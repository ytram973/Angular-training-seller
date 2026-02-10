import { inject ,PLATFORM_ID} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { map, take } from 'rxjs/operators';

/**
 * Garde d'authentification pour protéger les routes
 * Vérifie si l'utilisateur est connecté avant d'accéder à une route
 */
export const authGuard: CanActivateFn = (route, state) => {
  // Injection des dépendances nécessaires
  const platformId = inject(PLATFORM_ID);        // Identifiant de la plateforme (browser, server)
  const auth = inject(AuthService);             // Service d'authentification
  const router = inject(Router);                // Router pour la navigation

  // Vérification si on est côté client (browser) ou serveur (SSR)
  // En SSR (Server-Side Rendering), on saute la vérification d'authentification
  if (!isPlatformBrowser(platformId)) {
    return true; // Autorise l'accès pendant le rendu côté serveur
  }

  // Côté client : vérification de l'authentification
  return auth.currentUser$.pipe(
    take(1), // Prend seulement la première émission et se désabonne
    map(user => {
      // Si un utilisateur est connecté
      if (user) {
        return true; // Autorise l'accès à la route
      }

      // Si aucun utilisateur n'est connecté
      // Redirection vers la page de connexion
      router.navigate(['/signIn'], {
        // Conservation de l'URL demandée pour redirection après connexion
        queryParams: { redirectTo: state.url },
      });
      
      return false; // Bloque l'accès à la route
    })
  );
};