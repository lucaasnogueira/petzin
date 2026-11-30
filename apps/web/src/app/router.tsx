import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { NotFoundPage } from '@/components/layout/NotFoundPage';
import { RouteErrorPage } from '@/components/layout/RouteErrorPage';
import { Spinner } from '@/components/ui/Spinner';

/** Cada página é um chunk próprio, carregado só quando visitada. */
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    hydrateFallbackElement: <Spinner />,
    children: [
      {
        errorElement: <RouteErrorPage />,
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/features/dashboard/DashboardPage')).DashboardPage,
            }),
          },
          {
            path: 'reservations',
            lazy: async () => ({
              Component: (await import('@/features/reservations/ReservationsPage'))
                .ReservationsPage,
            }),
          },
          {
            path: 'reservations/new',
            lazy: async () => ({
              Component: (await import('@/features/reservations/NewReservationPage'))
                .NewReservationPage,
            }),
          },
          {
            path: 'owners',
            lazy: async () => ({
              Component: (await import('@/features/owners/OwnersPage')).OwnersPage,
            }),
          },
          {
            path: 'owners/:ownerId',
            lazy: async () => ({
              Component: (await import('@/features/owners/OwnerDetailPage')).OwnerDetailPage,
            }),
          },
          {
            path: 'pets',
            lazy: async () => ({
              Component: (await import('@/features/pets/PetsPage')).PetsPage,
            }),
          },
          {
            path: 'pets/:petId',
            lazy: async () => ({
              Component: (await import('@/features/pets/PetDetailPage')).PetDetailPage,
            }),
          },
          {
            path: 'kennels',
            lazy: async () => ({
              Component: (await import('@/features/kennels/KennelsPage')).KennelsPage,
            }),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
