import { Suspense } from 'react';
import { lazyWithReload } from '@/lib/lazy';
import { Navigate, type RouteObject } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import { RequireAuth } from './RequireAuth';

// Chaque écran est un fichier JS séparé, chargé à la première visite
const LoginPage = lazyWithReload(() => import('@/features/auth/pages/LoginPage'));
const DashboardPage = lazyWithReload(() => import('@/features/dashboard/pages/DashboardPage'));
const ExplorerPage = lazyWithReload(() => import('@/features/classification/pages/ExplorerPage'));
const DocumentPage = lazyWithReload(() => import('@/features/documents/pages/DocumentPage'));
const InboxPage = lazyWithReload(() => import('@/features/inbox/pages/InboxPage'));
const SearchPage = lazyWithReload(() => import('@/features/search/pages/SearchPage'));
const AuditPage = lazyWithReload(() => import('@/features/audit/pages/AuditPage'));
const SettingsLayout = lazyWithReload(() => import('@/features/settings/pages/SettingsLayout'));
const SettingsIndex = lazyWithReload(() => import('@/features/settings/pages/SettingsIndex'));
const PlanSettings = lazyWithReload(() => import('@/features/settings/pages/PlanSettings'));
const TypesSettings = lazyWithReload(() => import('@/features/settings/pages/TypesSettings'));
const RulesSettings = lazyWithReload(() => import('@/features/settings/pages/RulesSettings'));
const TagsSettings = lazyWithReload(() => import('@/features/settings/pages/TagsSettings'));
const UsersSettings = lazyWithReload(() => import('@/features/settings/pages/UsersSettings'));
const StorageSettings = lazyWithReload(() => import('@/features/settings/pages/StorageSettings'));
const OcrSettings = lazyWithReload(() => import('@/features/settings/pages/OcrSettings'));
const PhysicalLayout = lazyWithReload(() => import('@/features/physical/pages/PhysicalLayout'));
const LocationsPage = lazyWithReload(() => import('@/features/physical/pages/LocationsPage'));
const LoansPage = lazyWithReload(() => import('@/features/physical/pages/LoansPage'));
const LevelsPage = lazyWithReload(() => import('@/features/physical/pages/LevelsPage'));
const LifecycleLayout = lazyWithReload(() => import('@/features/lifecycle/pages/LifecycleLayout'));
const DuePage = lazyWithReload(() => import('@/features/lifecycle/pages/DuePage'));
const ListsPage = lazyWithReload(() => import('@/features/lifecycle/pages/ListsPage'));
const ListDetailPage = lazyWithReload(() => import('@/features/lifecycle/pages/ListDetailPage'));
const HoldsPage = lazyWithReload(() => import('@/features/lifecycle/pages/HoldsPage'));
const NotFoundPage = lazyWithReload(() => import('@/components/shared/NotFoundPage'));

export const routes: RouteObject[] = [
  {
    path: '/connexion',
    element: (
      <Suspense fallback={null}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'explorateur', element: <ExplorerPage /> },
          { path: 'a-classer', element: <InboxPage /> },
          { path: 'recherche', element: <SearchPage /> },
          { path: 'documents/:id', element: <DocumentPage /> },
          { path: 'audit', element: <AuditPage /> },
          {
            path: 'archives-physiques',
            element: <PhysicalLayout />,
            children: [
              { index: true, element: <Navigate to="emplacements" replace /> },
              { path: 'emplacements', element: <LocationsPage /> },
              { path: 'prets', element: <LoansPage /> },
              { path: 'niveaux', element: <LevelsPage /> },
            ],
          },
          {
            path: 'parametrage',
            element: <SettingsLayout />,
            children: [
              { index: true, element: <SettingsIndex /> },
              { path: 'plan', element: <PlanSettings /> },
              { path: 'types', element: <TypesSettings /> },
              { path: 'regles', element: <RulesSettings /> },
              { path: 'tags', element: <TagsSettings /> },
              { path: 'utilisateurs', element: <UsersSettings /> },
              { path: 'stockage', element: <StorageSettings /> },
              { path: 'ocr', element: <OcrSettings /> },
            ],
          },
          {
            path: 'cycle-de-vie',
            element: <LifecycleLayout />,
            children: [
              { index: true, element: <Navigate to="echeancier" replace /> },
              { path: 'echeancier', element: <DuePage /> },
              { path: 'bordereaux', element: <ListsPage /> },
              { path: 'bordereaux/:id', element: <ListDetailPage /> },
              { path: 'gels', element: <HoldsPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
