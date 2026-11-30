import { Injectable } from '@nestjs/common';
import { type Page, type PageRequest, toPage } from '../../../common/application/pagination';
import { Clock } from '../../../common/domain/clock';
import { BusinessRuleError, NotFoundError } from '../../../common/domain/domain.errors';
import { PetsRepository } from '../../pets/application/pets.repository';
import {
  type ReservationDetails,
  reservationPhase,
  type ReservationPhase,
} from '../domain/reservation';
import { type ReservationFilter, ReservationsRepository } from './reservations.repository';

/** A reserva como a recepção a vê: com a fase calculada para hoje. */
type ReservationView = ReservationDetails & { phase: ReservationPhase };

@Injectable()
export class ReservationsQueryService {
  constructor(
    private readonly reservations: ReservationsRepository,
    private readonly pets: PetsRepository,
    private readonly clock: Clock,
  ) {}

  async list(query: ReservationFilter & PageRequest): Promise<Page<ReservationView>> {
    if (query.from && query.to && query.to <= query.from) {
      throw new BusinessRuleError(
        'INVALID_DATE_RANGE',
        'O parâmetro "to" deve ser posterior a "from".',
      );
    }
    const { items, total } = await this.reservations.findPage(query, this.clock.today());
    return toPage({ items: items.map((item) => this.toView(item)), total }, query);
  }

  async listByPet(petId: number, page: PageRequest): Promise<Page<ReservationView>> {
    if (!(await this.pets.exists(petId))) throw new NotFoundError('PET', petId);
    return this.list({ ...page, petId, order: 'desc' });
  }

  async getById(id: number): Promise<ReservationView> {
    const reservation = await this.reservations.findById(id);
    if (!reservation) throw new NotFoundError('RESERVATION', id);
    return this.toView(reservation);
  }

  private toView(reservation: ReservationDetails): ReservationView {
    return { ...reservation, phase: reservationPhase(reservation, this.clock.today()) };
  }
}
