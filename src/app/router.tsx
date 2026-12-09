import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { HomePage } from '../pages/HomePage';
import { InodesPage } from '../pages/InodesPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PresentationPage } from '../pages/PresentationPage';
import { ProcessesPage } from '../pages/ProcessesPage';
import { TerminalPage } from '../pages/TerminalPage';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppShell />,
      children: [
        {
          index: true,
          element: <HomePage />,
        },
        {
          path: 'presentation',
          element: <PresentationPage />,
        },
        {
          path: 'inodes',
          element: <InodesPage />,
        },
        {
          path: 'processes',
          element: <ProcessesPage />,
        },
        {
          path: 'terminal',
          element: <TerminalPage />,
        },
        {
          path: '*',
          element: <NotFoundPage />,
        },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  },
);
