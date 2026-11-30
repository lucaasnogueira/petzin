import { count } from 'drizzle-orm';
import { addDays } from '../common/domain/calendar-date';
import { calculateTotal } from '../modules/pricing/domain/daily-rate';
import type { Database } from './database.types';
import {
  dailyRates,
  healthRecords,
  kennels,
  owners,
  pets,
  reservationPets,
  reservations,
} from './schema';

const TOTAL_KENNELS = 15;
const DEFAULT_DAILY_RATE = '80.00';

/**
 * Dados essenciais para o hotel funcionar: os 15 canis e a diária inicial.
 * Idempotente: só insere o que ainda não existe.
 */
export async function seedEssentials(db: Database): Promise<void> {
  await db
    .insert(kennels)
    .values(Array.from({ length: TOTAL_KENNELS }, (_, index) => ({ number: index + 1 })))
    .onConflictDoNothing();

  await db
    .insert(dailyRates)
    .values({ amount: DEFAULT_DAILY_RATE, validFrom: '2020-01-01' })
    .onConflictDoNothing();
}

/**
 * Dados de demonstração. Inclui o caso do enunciado (Carlos, Rex e Bolinha), agora modelado
 * corretamente: um tutor, dois pets independentes e uma reserva que os associa.
 * Só roda com o banco sem tutores, para não duplicar dados.
 */
export async function seedSampleData(db: Database, today: string): Promise<boolean> {
  const [{ total }] = await db.select({ total: count() }).from(owners);
  if (total > 0) return false;

  await db.transaction(async (tx) => {
    const [carlos, mariana, joao] = await tx
      .insert(owners)
      .values([
        { name: 'Carlos Almeida', phone: '11999999999', email: 'carlos.almeida@email.com' },
        { name: 'Mariana Souza', phone: '92988887777', email: 'mariana.souza@email.com' },
        { name: 'João Pereira', phone: '92991234567' },
      ])
      .returning();

    const [rex, bolinha, mia, thor] = await tx
      .insert(pets)
      .values([
        {
          ownerId: carlos.id,
          name: 'Rex',
          species: 'DOG',
          breed: 'Labrador',
          birthDate: '2019-03-12',
        },
        {
          ownerId: carlos.id,
          name: 'Bolinha',
          species: 'DOG',
          breed: 'Poodle',
          birthDate: '2021-07-01',
        },
        { ownerId: mariana.id, name: 'Mia', species: 'CAT', breed: 'Siamês' },
        {
          ownerId: joao.id,
          name: 'Thor',
          species: 'DOG',
          breed: 'Vira-lata',
          notes: 'Medroso com trovões',
        },
      ])
      .returning();

    await tx.insert(healthRecords).values([
      {
        petId: rex.id,
        type: 'VACCINE',
        description: 'V10 — reforço anual',
        recordedAt: '2025-03-10',
      },
      { petId: rex.id, type: 'ALLERGY', description: 'Alergia a frango', recordedAt: '2024-08-02' },
      {
        petId: rex.id,
        type: 'CONSULTATION',
        description: 'Check-up: saudável',
        recordedAt: '2025-09-15',
      },
      {
        petId: mia.id,
        type: 'MEDICATION',
        description: 'Vermífugo trimestral',
        recordedAt: '2025-10-01',
      },
    ]);

    const [kennel1, kennel2] = await tx.select().from(kennels).orderBy(kennels.number).limit(2);
    const stays = [
      {
        ownerId: carlos.id,
        kennelId: kennel1.id,
        start: 3,
        nights: 5,
        petIds: [rex.id, bolinha.id],
      },
      { ownerId: mariana.id, kennelId: kennel2.id, start: 0, nights: 2, petIds: [mia.id] },
      { ownerId: joao.id, kennelId: kennel2.id, start: 10, nights: 3, petIds: [thor.id] },
    ];

    for (const stay of stays) {
      const [reservation] = await tx
        .insert(reservations)
        .values({
          ownerId: stay.ownerId,
          kennelId: stay.kennelId,
          checkIn: addDays(today, stay.start),
          checkOut: addDays(today, stay.start + stay.nights),
          nights: stay.nights,
          dailyRate: DEFAULT_DAILY_RATE,
          totalAmount: calculateTotal(stay.nights, DEFAULT_DAILY_RATE),
        })
        .returning();
      await tx.insert(reservationPets).values(
        stay.petIds.map((petId) => ({
          reservationId: reservation.id,
          petId,
          ownerId: stay.ownerId,
        })),
      );
    }
  });

  return true;
}
