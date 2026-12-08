// Catalogue d'exercices de base. Images : Free Exercise DB (domaine public, Unlicense).

struct CatalogEntry {
    let key: String
    let name: String
    let muscle: String
    let equipment: String
    let rest: Int
}

enum ExerciseCatalog {
    static let muscleGroups = ["Pectoraux", "Dos", "Épaules", "Biceps", "Triceps", "Jambes", "Fessiers", "Mollets", "Abdos"]

    static let entries: [CatalogEntry] = [
        CatalogEntry(key: "Barbell_Bench_Press_-_Medium_Grip", name: "Développé couché barre", muscle: "Pectoraux", equipment: "Barre", rest: 120),
        CatalogEntry(key: "Barbell_Incline_Bench_Press_-_Medium_Grip", name: "Développé incliné barre", muscle: "Pectoraux", equipment: "Barre", rest: 120),
        CatalogEntry(key: "Dumbbell_Bench_Press", name: "Développé couché haltères", muscle: "Pectoraux", equipment: "Haltères", rest: 90),
        CatalogEntry(key: "Incline_Dumbbell_Press", name: "Développé incliné haltères", muscle: "Pectoraux", equipment: "Haltères", rest: 90),
        CatalogEntry(key: "Machine_Bench_Press", name: "Développé couché machine", muscle: "Pectoraux", equipment: "Machine", rest: 90),
        CatalogEntry(key: "Leverage_Chest_Press", name: "Presse pectoraux", muscle: "Pectoraux", equipment: "Machine", rest: 90),
        CatalogEntry(key: "Butterfly", name: "Butterfly (pec deck)", muscle: "Pectoraux", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Cable_Crossover", name: "Écarté poulie vis-à-vis", muscle: "Pectoraux", equipment: "Poulie", rest: 60),
        CatalogEntry(key: "Dips_-_Chest_Version", name: "Dips pectoraux", muscle: "Pectoraux", equipment: "Poids du corps", rest: 90),
        CatalogEntry(key: "Pushups", name: "Pompes", muscle: "Pectoraux", equipment: "Poids du corps", rest: 60),
        CatalogEntry(key: "Pullups", name: "Tractions pronation", muscle: "Dos", equipment: "Poids du corps", rest: 120),
        CatalogEntry(key: "Chin-Up", name: "Tractions supination", muscle: "Dos", equipment: "Poids du corps", rest: 120),
        CatalogEntry(key: "Wide-Grip_Lat_Pulldown", name: "Tirage vertical prise large", muscle: "Dos", equipment: "Poulie", rest: 90),
        CatalogEntry(key: "Seated_Cable_Rows", name: "Tirage horizontal poulie", muscle: "Dos", equipment: "Poulie", rest: 90),
        CatalogEntry(key: "Bent_Over_Barbell_Row", name: "Rowing barre", muscle: "Dos", equipment: "Barre", rest: 120),
        CatalogEntry(key: "One-Arm_Dumbbell_Row", name: "Rowing haltère un bras", muscle: "Dos", equipment: "Haltères", rest: 60),
        CatalogEntry(key: "T-Bar_Row_with_Handle", name: "Rowing T-bar", muscle: "Dos", equipment: "Barre", rest: 90),
        CatalogEntry(key: "Straight-Arm_Pulldown", name: "Pull-over poulie bras tendus", muscle: "Dos", equipment: "Poulie", rest: 60),
        CatalogEntry(key: "Barbell_Deadlift", name: "Soulevé de terre", muscle: "Dos", equipment: "Barre", rest: 180),
        CatalogEntry(key: "Barbell_Shrug", name: "Shrugs barre", muscle: "Dos", equipment: "Barre", rest: 60),
        CatalogEntry(key: "Standing_Military_Press", name: "Développé militaire", muscle: "Épaules", equipment: "Barre", rest: 120),
        CatalogEntry(key: "Dumbbell_Shoulder_Press", name: "Développé épaules haltères", muscle: "Épaules", equipment: "Haltères", rest: 90),
        CatalogEntry(key: "Arnold_Dumbbell_Press", name: "Développé Arnold", muscle: "Épaules", equipment: "Haltères", rest: 90),
        CatalogEntry(key: "Side_Lateral_Raise", name: "Élévations latérales", muscle: "Épaules", equipment: "Haltères", rest: 60),
        CatalogEntry(key: "Reverse_Flyes", name: "Oiseau haltères", muscle: "Épaules", equipment: "Haltères", rest: 60),
        CatalogEntry(key: "Face_Pull", name: "Face pull", muscle: "Épaules", equipment: "Poulie", rest: 60),
        CatalogEntry(key: "Barbell_Curl", name: "Curl barre", muscle: "Biceps", equipment: "Barre", rest: 60),
        CatalogEntry(key: "Dumbbell_Bicep_Curl", name: "Curl haltères", muscle: "Biceps", equipment: "Haltères", rest: 60),
        CatalogEntry(key: "Hammer_Curls", name: "Curl marteau", muscle: "Biceps", equipment: "Haltères", rest: 60),
        CatalogEntry(key: "Preacher_Curl", name: "Curl pupitre", muscle: "Biceps", equipment: "Barre", rest: 60),
        CatalogEntry(key: "Triceps_Pushdown", name: "Extension triceps poulie", muscle: "Triceps", equipment: "Poulie", rest: 60),
        CatalogEntry(key: "EZ-Bar_Skullcrusher", name: "Barre au front", muscle: "Triceps", equipment: "Barre", rest: 60),
        CatalogEntry(key: "Lying_Triceps_Press", name: "Extension triceps allongé", muscle: "Triceps", equipment: "Barre", rest: 60),
        CatalogEntry(key: "Close-Grip_Barbell_Bench_Press", name: "Développé couché prise serrée", muscle: "Triceps", equipment: "Barre", rest: 90),
        CatalogEntry(key: "Barbell_Squat", name: "Squat barre", muscle: "Jambes", equipment: "Barre", rest: 180),
        CatalogEntry(key: "Front_Squats_With_Two_Kettlebells", name: "Front squat kettlebells", muscle: "Jambes", equipment: "Kettlebell", rest: 120),
        CatalogEntry(key: "Goblet_Squat", name: "Goblet squat", muscle: "Jambes", equipment: "Haltères", rest: 90),
        CatalogEntry(key: "Smith_Machine_Squat", name: "Squat Smith machine", muscle: "Jambes", equipment: "Machine", rest: 120),
        CatalogEntry(key: "Hack_Squat", name: "Hack squat", muscle: "Jambes", equipment: "Machine", rest: 120),
        CatalogEntry(key: "Leg_Press", name: "Presse à cuisses", muscle: "Jambes", equipment: "Machine", rest: 120),
        CatalogEntry(key: "Leg_Extensions", name: "Leg extension", muscle: "Jambes", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Lying_Leg_Curls", name: "Leg curl allongé", muscle: "Jambes", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Seated_Leg_Curl", name: "Leg curl assis", muscle: "Jambes", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Romanian_Deadlift", name: "Soulevé de terre roumain", muscle: "Jambes", equipment: "Barre", rest: 120),
        CatalogEntry(key: "Dumbbell_Lunges", name: "Fentes haltères", muscle: "Jambes", equipment: "Haltères", rest: 90),
        CatalogEntry(key: "Barbell_Hip_Thrust", name: "Hip thrust", muscle: "Fessiers", equipment: "Barre", rest: 90),
        CatalogEntry(key: "Glute_Kickback", name: "Kickback fessiers", muscle: "Fessiers", equipment: "Poids du corps", rest: 60),
        CatalogEntry(key: "Thigh_Abductor", name: "Abducteurs machine", muscle: "Fessiers", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Thigh_Adductor", name: "Adducteurs machine", muscle: "Jambes", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Standing_Calf_Raises", name: "Mollets debout", muscle: "Mollets", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Seated_Calf_Raise", name: "Mollets assis", muscle: "Mollets", equipment: "Machine", rest: 60),
        CatalogEntry(key: "Plank", name: "Gainage planche", muscle: "Abdos", equipment: "Poids du corps", rest: 45),
        CatalogEntry(key: "Crunches", name: "Crunch", muscle: "Abdos", equipment: "Poids du corps", rest: 45),
        CatalogEntry(key: "Cable_Crunch", name: "Crunch poulie", muscle: "Abdos", equipment: "Poulie", rest: 45),
        CatalogEntry(key: "Hanging_Leg_Raise", name: "Relevé de jambes suspendu", muscle: "Abdos", equipment: "Poids du corps", rest: 60),
        CatalogEntry(key: "Ab_Roller", name: "Roue abdominale", muscle: "Abdos", equipment: "Poids du corps", rest: 60),
        CatalogEntry(key: "Russian_Twist", name: "Russian twist", muscle: "Abdos", equipment: "Poids du corps", rest: 45),
    ]
}
