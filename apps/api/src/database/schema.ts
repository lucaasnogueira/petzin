/**
 * Modelo de dados do PetzIn (Drizzle ORM + PostgreSQL).
 * A análise completa — problemas do modelo original e decisões — está em docs/ANALISE.md.
 *
 * Duas regras de integridade não são expressáveis pelo schema do Drizzle e vivem em uma
 * migration SQL escrita à mão (drizzle/0001_integrity_rules.sql):
 *   - EXCLUDE constraint: um canil não pode ter duas reservas confirmadas com datas sobrepostas;
 *   - trigger que limita cada reserva (= um canil) a no máximo 2 pets.
 */
import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  timestamp,
  unique,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';
import { HEALTH_RECORD_TYPES } from '../modules/health-records/domain/health-record';
import { SPECIES } from '../modules/pets/domain/pet';
import { RESERVATION_STATUSES } from '../modules/reservations/domain/reservation';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true, precision: 3 })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const speciesEnum = pgEnum('species', SPECIES);
export const healthRecordTypeEnum = pgEnum('health_record_type', HEALTH_RECORD_TYPES);
export const reservationStatusEnum = pgEnum('reservation_status', RESERVATION_STATUSES);

/** Tutor (dono). Os dados de contato ficam em um único lugar. */
export const owners = pgTable(
  'owners',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 120 }).notNull(),
    /** Somente dígitos (DDD + número), normalizado na entrada. */
    phone: varchar('phone', { length: 20 }).notNull(),
    email: varchar('email', { length: 160 }).unique(),
    ...timestamps,
  },
  (t) => [
    index('owners_name_idx').on(t.name),
    check('owners_phone_digits_chk', sql`${t.phone} ~ '^[0-9]{10,13}$'`),
  ],
);

/** Catálogo de raças por espécie: evita "Labrador", "labrador" e "Lab" convivendo nos pets. */
export const breeds = pgTable(
  'breeds',
  {
    id: serial('id').primaryKey(),
    species: speciesEnum('species').notNull(),
    name: varchar('name', { length: 80 }).notNull(),
    ...timestamps,
  },
  (t) => [
    // Alvo da FK composta em pets: o banco garante que a raça é da espécie do pet.
    unique('breeds_species_name_key').on(t.species, t.name),
    uniqueIndex('breeds_species_lower_name_key').on(t.species, sql`lower(${t.name})`),
  ],
);

/** Cada animal é uma linha própria, então dá para buscar o "Rex" individualmente. */
export const pets = pgTable(
  'pets',
  {
    id: serial('id').primaryKey(),
    ownerId: integer('owner_id')
      .notNull()
      .references(() => owners.id, { onDelete: 'restrict' }),
    name: varchar('name', { length: 80 }).notNull(),
    species: speciesEnum('species').notNull(),
    breed: varchar('breed', { length: 80 }),
    birthDate: date('birth_date', { mode: 'string' }),
    notes: varchar('notes', { length: 500 }),
    ...timestamps,
  },
  (t) => [
    // Alvo da FK composta em reservation_pets: o banco garante que o pet é do tutor da reserva.
    unique('pets_id_owner_id_key').on(t.id, t.ownerId),
    // Renomear a raça atualiza os pets; raça em uso não pode ser apagada.
    foreignKey({
      name: 'pets_breed_fk',
      columns: [t.species, t.breed],
      foreignColumns: [breeds.species, breeds.name],
    })
      .onUpdate('cascade')
      .onDelete('restrict'),
    index('pets_species_breed_idx').on(t.species, t.breed),
    index('pets_owner_id_idx').on(t.ownerId),
    index('pets_name_idx').on(t.name),
  ],
);

/** Histórico de saúde por pet: vacinas, consultas, medicações, alergias e observações. */
export const healthRecords = pgTable(
  'health_records',
  {
    id: serial('id').primaryKey(),
    petId: integer('pet_id')
      .notNull()
      .references(() => pets.id, { onDelete: 'cascade' }),
    type: healthRecordTypeEnum('type').notNull(),
    description: varchar('description', { length: 1000 }).notNull(),
    recordedAt: date('recorded_at', { mode: 'string' }).notNull(),
    createdAt: timestamps.createdAt,
  },
  (t) => [index('health_records_pet_id_recorded_at_idx').on(t.petId, t.recordedAt.desc())],
);

/** Unidade física de hospedagem. O hotel tem 15 (seed). Canil inativo não recebe reservas. */
export const kennels = pgTable(
  'kennels',
  {
    id: serial('id').primaryKey(),
    number: integer('number').notNull().unique(),
    active: boolean('active').notNull().default(true),
    createdAt: timestamps.createdAt,
  },
  (t) => [check('kennels_number_positive_chk', sql`${t.number} > 0`)],
);

/** Tabela de preços com vigência: a diária pode mudar sem afetar reservas já feitas. */
export const dailyRates = pgTable(
  'daily_rates',
  {
    id: serial('id').primaryKey(),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    validFrom: date('valid_from', { mode: 'string' }).notNull().unique(),
    createdAt: timestamps.createdAt,
  },
  (t) => [check('daily_rates_amount_positive_chk', sql`${t.amount} > 0`)],
);

/**
 * Uma reserva ocupa exatamente um canil no intervalo [check_in, check_out).
 * O dia de saída não é cobrado e libera o canil para uma nova entrada no mesmo dia.
 */
export const reservations = pgTable(
  'reservations',
  {
    id: serial('id').primaryKey(),
    ownerId: integer('owner_id')
      .notNull()
      .references(() => owners.id, { onDelete: 'restrict' }),
    kennelId: integer('kennel_id')
      .notNull()
      .references(() => kennels.id, { onDelete: 'restrict' }),
    checkIn: date('check_in', { mode: 'string' }).notNull(),
    checkOut: date('check_out', { mode: 'string' }).notNull(),
    nights: integer('nights').notNull(),
    /** Cópia da diária vigente no momento da reserva (snapshot de preço). */
    dailyRate: numeric('daily_rate', { precision: 10, scale: 2 }).notNull(),
    totalAmount: numeric('total_amount', { precision: 10, scale: 2 }).notNull(),
    status: reservationStatusEnum('status').notNull().default('CONFIRMED'),
    notes: varchar('notes', { length: 500 }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true, precision: 3 }),
    ...timestamps,
  },
  (t) => [
    unique('reservations_id_owner_id_key').on(t.id, t.ownerId),
    index('reservations_owner_id_idx').on(t.ownerId),
    index('reservations_period_idx').on(t.checkIn, t.checkOut),
    check('reservations_period_chk', sql`${t.checkOut} > ${t.checkIn}`),
    check('reservations_nights_chk', sql`${t.nights} = (${t.checkOut} - ${t.checkIn})`),
    check('reservations_total_chk', sql`${t.totalAmount} = ${t.nights} * ${t.dailyRate}`),
    check(
      'reservations_cancelled_at_chk',
      sql`(${t.status} = 'CANCELLED') = (${t.cancelledAt} IS NOT NULL)`,
    ),
  ],
);

/**
 * Associação N:N entre reserva e pets. O owner_id participa das duas FKs compostas,
 * então o banco rejeita um pet de outro tutor na mesma reserva.
 */
export const reservationPets = pgTable(
  'reservation_pets',
  {
    reservationId: integer('reservation_id').notNull(),
    petId: integer('pet_id').notNull(),
    ownerId: integer('owner_id').notNull(),
  },
  (t) => [
    primaryKey({ name: 'reservation_pets_pkey', columns: [t.reservationId, t.petId] }),
    foreignKey({
      name: 'reservation_pets_reservation_fk',
      columns: [t.reservationId, t.ownerId],
      foreignColumns: [reservations.id, reservations.ownerId],
    }).onDelete('cascade'),
    foreignKey({
      name: 'reservation_pets_pet_fk',
      columns: [t.petId, t.ownerId],
      foreignColumns: [pets.id, pets.ownerId],
    }).onDelete('restrict'),
    index('reservation_pets_pet_id_idx').on(t.petId),
  ],
);

// Relações usadas pela API de consultas relacionais do Drizzle (db.query.*).
export const ownersRelations = relations(owners, ({ many }) => ({
  pets: many(pets),
}));

export const petsRelations = relations(pets, ({ one }) => ({
  owner: one(owners, { fields: [pets.ownerId], references: [owners.id] }),
}));

export const reservationsRelations = relations(reservations, ({ one, many }) => ({
  owner: one(owners, { fields: [reservations.ownerId], references: [owners.id] }),
  kennel: one(kennels, { fields: [reservations.kennelId], references: [kennels.id] }),
  pets: many(reservationPets),
}));

export const reservationPetsRelations = relations(reservationPets, ({ one }) => ({
  reservation: one(reservations, {
    fields: [reservationPets.reservationId],
    references: [reservations.id],
  }),
  pet: one(pets, { fields: [reservationPets.petId], references: [pets.id] }),
}));
