// Translate the known legacy producer vocabulary only at display time.
// Unrecognised subjects remain verbatim; this is not a protocol rewrite.
const exact = new Map([
 ['Libre','Free'], ['Dernière fusion vérifiée','Last merge verified'],
 ['Implémentation en cours','Implementing'], ['Correction en cours','Fixing'],
 ['Planification en cours','Planning'], ['Revue de spec en cours','Reviewing the spec'],
 ['Revue des règles en cours','Reviewing the rules'], ['Fusion en cours','Merging'],
 ['Démarrage','Starting'], ['Diagnostic en cours','Diagnosing'],
 ['Tests en cours','Tests running'], ['Contrôle complet en attente','Full check waiting'],
 ['Revue à faire','Review needed'], ['Revue en cours','Review running'],
 ['Tests réussis, revues à faire','Tests passed, reviews needed'],
 ['Correction relue','Fix reviewed'], ['Revues terminées, contrôle à lancer','Reviews complete, check needed'],
 ['Contrôle à lancer','Check needed'], ['Attend Chromium','Waiting for Chromium'],
 ['Sauvegarde en cours','Backing up'], ['Test à lancer après la suite en cours','Test needed after the running suite'],
 ['Lecture seule','Read-only'], ['Session en lecture seule','Read-only session']
]);
export function publicLabel(label){
 if(typeof label!=='string')return '';
 if(exact.has(label))return exact.get(label);
 const full=/^(Tests en cours\s*:\s+contrôle complet|Contrôle complet en attente)(?: de (\d+) PR)?$/.exec(label);
 if(full)return (full[1].startsWith('Tests')?'Tests running: full check':'Full check waiting')+(full[2]?' of '+full[2]+' PRs':'');
 return label.replace(/^Tests en cours\s*:\s+/, 'Tests running: ').replace(/^Diagnostic en cours\s*:\s+/, 'Diagnosing: ');
}
