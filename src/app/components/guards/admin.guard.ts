import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { map, take } from 'rxjs/operators';

/**
 * Garde d'administration pour protéger les routes réservées aux administrateurs
 * Vérifie si l'utilisateur est connecté ET possède le rôle 'ADMIN'
 */
export const adminGuard: CanActivateFn = (route, state) => {
  // Injection des dépendances nécessaires
  const platformId = inject(PLATFORM_ID);        // Identifiant de la plateforme (browser, server)
  const auth = inject(AuthService);             // Service d'authentification
  const router = inject(Router);                // Router pour la navigation

  // Vérification si on est côté client (browser) ou serveur (SSR)
  // En SSR (Server-Side Rendering), on saute la vérification
  if (!isPlatformBrowser(platformId)) {
    return true; // Autorise l'accès pendant le rendu côté serveur
  }

  // Côté client : vérification des droits administrateur
  return auth.currentUser$.pipe(
    take(1), // Prend seulement la première émission et se désabonne
    map(user => {
      // Cas 1 : Utilisateur non connecté
      if (!user) {
        // Redirection vers la page de connexion avec conservation de l'URL demandée
        router.navigate(['/signIn'], { 
          queryParams: { redirectTo: state.url } 
        });
        return false; // Bloque l'accès à la route
      }

      // Cas 2 : Utilisateur connecté avec rôle ADMIN
      if (user.role === 'ADMIN') {
        return true; // Autorise l'accès à la route
      }

      // Cas 3 : Utilisateur connecté mais sans rôle ADMIN
      // Redirection vers la page d'accueil (ou une page "accès refusé")
      router.navigateByUrl('/');
      return false; // Bloque l'accès à la route
    })
  );
};