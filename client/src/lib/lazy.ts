import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const RELOAD_KEY = 'ged.reloadAfterDeploy';
/** Pas de second rechargement dans cet intervalle : évite une boucle si le fichier manque vraiment. */
const RELOAD_WINDOW_MS = 10_000;

/**
 * Après un redéploiement, les fichiers JavaScript changent de nom : un onglet resté ouvert demande
 * des fichiers qui n'existent plus. On recharge alors la page une fois, pour récupérer la nouvelle
 * version. Renvoie false si un rechargement vient déjà d'avoir lieu (l'erreur doit alors s'afficher).
 */
export function reloadAfterDeploy(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Stockage indisponible : recharger quand même une fois
  }
  window.location.reload();
  return true;
}

/** React.lazy qui recharge la page une fois si le fichier de l'écran a disparu après un redéploiement. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- même contrainte que React.lazy
export function lazyWithReload<T extends ComponentType<any>>(
  load: () => Promise<{ default: T }>,
): LazyExoticComponent<T> {
  return lazy(() =>
    load().catch((error: unknown) => {
      // Rechargement en cours : on attend la nouvelle page au lieu d'afficher une erreur
      if (reloadAfterDeploy()) return new Promise<never>(() => undefined);
      throw error;
    }),
  );
}
