import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
  {
    path: 'home',
    component: HomeComponent,
  },
  {
    path: 'feature-a',
    loadComponent: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './Component',
      })
        .then((m) => {
          console.log('Feature A Remote loaded:', m);
          return m.EntryComponent || m.default;
        })
        .catch((error) => {
          console.error('Error loading Feature A:', error);
          // Return a fallback component
          return import(
            './micro-frontends/feature-a-placeholder/feature-a-placeholder.component'
          ).then((c) => c.FeatureAPlaceholderComponent);
        }),
  },
  {
    path: 'feature-b',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4202/remoteEntry.js',
        exposedModule: './Module',
      })
        .then((m) => {
          console.log('Feature B Remote loaded:', m);
          return m.RemoteEntryModule;
        })
        .catch((error) => {
          console.error('Error loading Feature B:', error);
          // Return a fallback route
          return import(
            './micro-frontends/feature-b-placeholder/feature-b-placeholder.component'
          ).then((c) => [
            { path: '', component: c.FeatureBPlaceholderComponent },
          ]);
        }),
  },

  {
    path: '**',
    redirectTo: '',
  },
];
