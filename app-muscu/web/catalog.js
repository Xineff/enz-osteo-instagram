// Images : Free Exercise DB (domaine public, Unlicense)
const CATALOG = [
{
"key": "Barbell_Bench_Press_-_Medium_Grip",
"name": "Développé couché barre",
"muscle": "Pectoraux",
"equipment": "Barre",
"rest": 120
},
{
"key": "Barbell_Incline_Bench_Press_-_Medium_Grip",
"name": "Développé incliné barre",
"muscle": "Pectoraux",
"equipment": "Barre",
"rest": 120
},
{
"key": "Dumbbell_Bench_Press",
"name": "Développé couché haltères",
"muscle": "Pectoraux",
"equipment": "Haltères",
"rest": 90
},
{
"key": "Incline_Dumbbell_Press",
"name": "Développé incliné haltères",
"muscle": "Pectoraux",
"equipment": "Haltères",
"rest": 90
},
{
"key": "Machine_Bench_Press",
"name": "Développé couché machine",
"muscle": "Pectoraux",
"equipment": "Machine",
"rest": 90
},
{
"key": "Leverage_Chest_Press",
"name": "Presse pectoraux",
"muscle": "Pectoraux",
"equipment": "Machine",
"rest": 90
},
{
"key": "Butterfly",
"name": "Butterfly (pec deck)",
"muscle": "Pectoraux",
"equipment": "Machine",
"rest": 60
},
{
"key": "Cable_Crossover",
"name": "Écarté poulie vis-à-vis",
"muscle": "Pectoraux",
"equipment": "Poulie",
"rest": 60
},
{
"key": "Dips_-_Chest_Version",
"name": "Dips pectoraux",
"muscle": "Pectoraux",
"equipment": "Poids du corps",
"rest": 90
},
{
"key": "Pushups",
"name": "Pompes",
"muscle": "Pectoraux",
"equipment": "Poids du corps",
"rest": 60
},
{
"key": "Pullups",
"name": "Tractions pronation",
"muscle": "Dos",
"equipment": "Poids du corps",
"rest": 120
},
{
"key": "Chin-Up",
"name": "Tractions supination",
"muscle": "Dos",
"equipment": "Poids du corps",
"rest": 120
},
{
"key": "Wide-Grip_Lat_Pulldown",
"name": "Tirage vertical prise large",
"muscle": "Dos",
"equipment": "Poulie",
"rest": 90
},
{
"key": "Seated_Cable_Rows",
"name": "Tirage horizontal poulie",
"muscle": "Dos",
"equipment": "Poulie",
"rest": 90
},
{
"key": "Bent_Over_Barbell_Row",
"name": "Rowing barre",
"muscle": "Dos",
"equipment": "Barre",
"rest": 120
},
{
"key": "One-Arm_Dumbbell_Row",
"name": "Rowing haltère un bras",
"muscle": "Dos",
"equipment": "Haltères",
"rest": 60
},
{
"key": "T-Bar_Row_with_Handle",
"name": "Rowing T-bar",
"muscle": "Dos",
"equipment": "Barre",
"rest": 90
},
{
"key": "Straight-Arm_Pulldown",
"name": "Pull-over poulie bras tendus",
"muscle": "Dos",
"equipment": "Poulie",
"rest": 60
},
{
"key": "Barbell_Deadlift",
"name": "Soulevé de terre",
"muscle": "Dos",
"equipment": "Barre",
"rest": 180
},
{
"key": "Barbell_Shrug",
"name": "Shrugs barre",
"muscle": "Dos",
"equipment": "Barre",
"rest": 60
},
{
"key": "Standing_Military_Press",
"name": "Développé militaire",
"muscle": "Épaules",
"equipment": "Barre",
"rest": 120
},
{
"key": "Dumbbell_Shoulder_Press",
"name": "Développé épaules haltères",
"muscle": "Épaules",
"equipment": "Haltères",
"rest": 90
},
{
"key": "Arnold_Dumbbell_Press",
"name": "Développé Arnold",
"muscle": "Épaules",
"equipment": "Haltères",
"rest": 90
},
{
"key": "Side_Lateral_Raise",
"name": "Élévations latérales",
"muscle": "Épaules",
"equipment": "Haltères",
"rest": 60
},
{
"key": "Reverse_Flyes",
"name": "Oiseau haltères",
"muscle": "Épaules",
"equipment": "Haltères",
"rest": 60
},
{
"key": "Face_Pull",
"name": "Face pull",
"muscle": "Épaules",
"equipment": "Poulie",
"rest": 60
},
{
"key": "Barbell_Curl",
"name": "Curl barre",
"muscle": "Biceps",
"equipment": "Barre",
"rest": 60
},
{
"key": "Dumbbell_Bicep_Curl",
"name": "Curl haltères",
"muscle": "Biceps",
"equipment": "Haltères",
"rest": 60
},
{
"key": "Hammer_Curls",
"name": "Curl marteau",
"muscle": "Biceps",
"equipment": "Haltères",
"rest": 60
},
{
"key": "Preacher_Curl",
"name": "Curl pupitre",
"muscle": "Biceps",
"equipment": "Barre",
"rest": 60
},
{
"key": "Triceps_Pushdown",
"name": "Extension triceps poulie",
"muscle": "Triceps",
"equipment": "Poulie",
"rest": 60
},
{
"key": "EZ-Bar_Skullcrusher",
"name": "Barre au front",
"muscle": "Triceps",
"equipment": "Barre",
"rest": 60
},
{
"key": "Lying_Triceps_Press",
"name": "Extension triceps allongé",
"muscle": "Triceps",
"equipment": "Barre",
"rest": 60
},
{
"key": "Close-Grip_Barbell_Bench_Press",
"name": "Développé couché prise serrée",
"muscle": "Triceps",
"equipment": "Barre",
"rest": 90
},
{
"key": "Barbell_Squat",
"name": "Squat barre",
"muscle": "Jambes",
"equipment": "Barre",
"rest": 180
},
{
"key": "Front_Squats_With_Two_Kettlebells",
"name": "Front squat kettlebells",
"muscle": "Jambes",
"equipment": "Kettlebell",
"rest": 120
},
{
"key": "Goblet_Squat",
"name": "Goblet squat",
"muscle": "Jambes",
"equipment": "Haltères",
"rest": 90
},
{
"key": "Smith_Machine_Squat",
"name": "Squat Smith machine",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 120
},
{
"key": "Hack_Squat",
"name": "Hack squat",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 120
},
{
"key": "Leg_Press",
"name": "Presse à cuisses",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 120
},
{
"key": "Leg_Extensions",
"name": "Leg extension",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 60
},
{
"key": "Lying_Leg_Curls",
"name": "Leg curl allongé",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 60
},
{
"key": "Seated_Leg_Curl",
"name": "Leg curl assis",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 60
},
{
"key": "Romanian_Deadlift",
"name": "Soulevé de terre roumain",
"muscle": "Jambes",
"equipment": "Barre",
"rest": 120
},
{
"key": "Dumbbell_Lunges",
"name": "Fentes haltères",
"muscle": "Jambes",
"equipment": "Haltères",
"rest": 90
},
{
"key": "Barbell_Hip_Thrust",
"name": "Hip thrust",
"muscle": "Fessiers",
"equipment": "Barre",
"rest": 90
},
{
"key": "Glute_Kickback",
"name": "Kickback fessiers",
"muscle": "Fessiers",
"equipment": "Poids du corps",
"rest": 60
},
{
"key": "Thigh_Abductor",
"name": "Abducteurs machine",
"muscle": "Fessiers",
"equipment": "Machine",
"rest": 60
},
{
"key": "Thigh_Adductor",
"name": "Adducteurs machine",
"muscle": "Jambes",
"equipment": "Machine",
"rest": 60
},
{
"key": "Standing_Calf_Raises",
"name": "Mollets debout",
"muscle": "Mollets",
"equipment": "Machine",
"rest": 60
},
{
"key": "Seated_Calf_Raise",
"name": "Mollets assis",
"muscle": "Mollets",
"equipment": "Machine",
"rest": 60
},
{
"key": "Plank",
"name": "Gainage planche",
"muscle": "Abdos",
"equipment": "Poids du corps",
"rest": 45
},
{
"key": "Crunches",
"name": "Crunch",
"muscle": "Abdos",
"equipment": "Poids du corps",
"rest": 45
},
{
"key": "Cable_Crunch",
"name": "Crunch poulie",
"muscle": "Abdos",
"equipment": "Poulie",
"rest": 45
},
{
"key": "Hanging_Leg_Raise",
"name": "Relevé de jambes suspendu",
"muscle": "Abdos",
"equipment": "Poids du corps",
"rest": 60
},
{
"key": "Ab_Roller",
"name": "Roue abdominale",
"muscle": "Abdos",
"equipment": "Poids du corps",
"rest": 60
},
{
"key": "Russian_Twist",
"name": "Russian twist",
"muscle": "Abdos",
"equipment": "Poids du corps",
"rest": 45
}
];

// Exercices du programme d'Enzo (PPL 4 jours, phase 1). « pic » = illustration la plus proche (null = pas d'image).
[
  ['eb_dc_decline', 'Développé couché haltères légèrement décliné', 'Pectoraux', 'Haltères', 120, 'Dumbbell_Bench_Press'],
  ['eb_incline_cp', 'Incline chest press', 'Pectoraux', 'Machine', 90, 'Leverage_Chest_Press'],
  ['eb_ecartes_poulie', 'Écartés poulies bras tendus (ou pec deck bras tendus)', 'Pectoraux', 'Poulie', 90, 'Cable_Crossover'],
  ['eb_cp_convergent', 'Chest press convergent prise neutre (ou chest press)', 'Pectoraux', 'Machine', 90, 'Machine_Bench_Press'],
  ['eb_ext_verticale', 'Extension verticale barre EZ poulie haute, pronation, face machine', 'Triceps', 'Poulie', 90, 'Triceps_Pushdown'],
  ['eb_ext_horizontale', 'Extension horizontale poulie haute, poignée en V', 'Triceps', 'Poulie', 90, 'Triceps_Pushdown'],
  ['eb_sdt_pronation', 'Soulevé de terre pronation (sangles de tirage)', 'Dos', 'Barre', 120, 'Barbell_Deadlift'],
  ['eb_tirage_pronation', 'Tirage buste prise pronation', 'Dos', 'Machine', 90, 'Bent_Over_Barbell_Row'],
  ['eb_tirage_triangle', 'Tirage horizontal poignée triangle (sangles)', 'Dos', 'Poulie', 90, 'Seated_Cable_Rows'],
  ['eb_rowing_uni', 'Rowing machine unilatéral (ou rowing bûcheron)', 'Dos', 'Machine', 90, 'One-Arm_Dumbbell_Row'],
  ['eb_dev_nuque', 'Développé nuque haltères assis', 'Épaules', 'Haltères', 90, 'Dumbbell_Shoulder_Press'],
  ['eb_peckdeck_inv', 'Peck deck inversé (arrière d\'épaule)', 'Épaules', 'Machine', 90, 'Reverse_Flyes'],
  ['eb_curl_ez', 'Curl barre EZ', 'Biceps', 'Barre', 90, 'Barbell_Curl'],
  ['eb_curl_concentre', 'Curl concentré', 'Biceps', 'Haltères', 90, 'Dumbbell_Bicep_Curl'],
  ['eb_presse_inclinee', 'Presse inclinée, pieds au milieu du plateau', 'Jambes', 'Machine', 90, 'Leg_Press'],
  ['eb_essuie_glace', 'Essuie-glace au sol', 'Abdos', 'Poids du corps', 0, null],
  ['eb_montee_bassin', 'Montée de bassin', 'Abdos', 'Poids du corps', 0, null],
  ['eb_crunch_lateral', 'Crunch latéral', 'Abdos', 'Poids du corps', 0, null],
].forEach(([key, name, muscle, equipment, rest, pic]) => CATALOG.push({ key, name, muscle, equipment, rest, pic }));
