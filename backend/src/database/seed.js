import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDatabase } from "./connection.js";

export const VERIFIED_SOURCES = [
  {
    name: "MedlinePlus (NIH)",
    url: "https://medlineplus.gov/"
  },
  {
    name: "World Health Organization (WHO)",
    url: "https://www.who.int/"
  },
  {
    name: "Centers for Disease Control and Prevention (CDC)",
    url: "https://www.cdc.gov/"
  },
  {
    name: "National Heart, Lung, and Blood Institute (NHLBI)",
    url: "https://www.nhlbi.nih.gov/"
  },
  {
    name: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    url: "https://www.niddk.nih.gov/"
  }
];

export const VERIFIED_TERMS = [
  {
    term: "diabetes",
    category: "Endocrinology",
    definition: "A chronic metabolic condition characterized by elevated blood glucose levels due to insufficient insulin production or insulin resistance.",
    frequency: 900,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["high blood sugar", "diabetes mellitus", "sugar disease"]
  },
  {
    term: "hypertension",
    category: "Cardiology",
    definition: "Persistently elevated blood pressure in the systemic arteries, increasing strain on the heart and blood vessels.",
    frequency: 700,
    sourceName: "World Health Organization (WHO)",
    aliases: ["high blood pressure", "elevated blood pressure"]
  },
  {
    term: "pneumonia",
    category: "Respiratory",
    definition: "An infection that inflames the air sacs in one or both lungs, which may fill with fluid or pus.",
    frequency: 650,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["lung infection"]
  },
  {
    term: "influenza",
    category: "Infectious Disease",
    definition: "A contagious respiratory illness caused by influenza viruses infecting the nose, throat, and sometimes the lungs.",
    frequency: 620,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["flu", "seasonal flu"]
  },
  {
    term: "anemia",
    category: "Hematology",
    definition: "A condition in which the blood lacks enough healthy red blood cells or hemoglobin to carry adequate oxygen to body tissues.",
    frequency: 580,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["low hemoglobin", "low red blood cells"]
  },
  {
    term: "acne",
    category: "Dermatology",
    definition: "A common skin condition occurring when hair follicles become plugged with oil and dead skin cells.",
    frequency: 560,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["acne vulgaris", "pimples"]
  },
  {
    term: "malaria",
    category: "Infectious Disease",
    definition: "A life-threatening mosquito-borne infectious disease caused by Plasmodium parasites.",
    frequency: 550,
    sourceName: "World Health Organization (WHO)",
    aliases: ["plasmodium infection"]
  },
  {
    term: "arthritis",
    category: "Rheumatology",
    definition: "Inflammation of one or more joints, commonly causing pain, stiffness, and swelling.",
    frequency: 540,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["joint inflammation"]
  },
  {
    term: "hepatitis",
    category: "Gastroenterology",
    definition: "Inflammation of the liver, most commonly caused by viral infections or toxic exposures.",
    frequency: 530,
    sourceName: "World Health Organization (WHO)",
    aliases: ["liver inflammation"]
  },
  {
    term: "prediabetes",
    category: "Endocrinology",
    definition: "A metabolic state in which blood glucose levels are higher than normal but not yet high enough for a type 2 diabetes diagnosis.",
    frequency: 520,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["borderline diabetes"]
  },
  {
    term: "tuberculosis",
    category: "Infectious Disease",
    definition: "A bacterial infectious disease caused by Mycobacterium tuberculosis that primarily affects the lungs.",
    frequency: 510,
    sourceName: "World Health Organization (WHO)",
    aliases: ["tb", "mycobacterium tuberculosis infection"]
  },
  {
    term: "asthma",
    category: "Respiratory",
    definition: "A chronic inflammatory airway disease causing recurring episodes of wheezing, shortness of breath, chest tightness, and coughing.",
    frequency: 500,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["bronchial asthma"]
  },
  {
    term: "arrhythmia",
    category: "Cardiology",
    definition: "An abnormal rate or rhythm of the heartbeat caused by irregular electrical signaling in the heart.",
    frequency: 490,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["irregular heartbeat", "heart rhythm disorder"]
  },
  {
    term: "insomnia",
    category: "Neurology",
    definition: "A sleep disorder characterized by persistent difficulty falling asleep, staying asleep, or achieving restorative sleep.",
    frequency: 480,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["sleeplessness"]
  },
  {
    term: "sepsis",
    category: "Infectious Disease",
    definition: "A life-threatening medical emergency triggered by the body's extreme systemic response to an infection.",
    frequency: 475,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["bloodstream infection response"]
  },
  {
    term: "hypoglycemia",
    category: "Endocrinology",
    definition: "A condition in which blood glucose drops below normal physiological levels.",
    frequency: 470,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["low blood sugar"]
  },
  {
    term: "hyperglycemia",
    category: "Endocrinology",
    definition: "Abnormally elevated blood glucose levels resulting from inadequate insulin action or secretion.",
    frequency: 465,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["elevated blood glucose"]
  },
  {
    term: "bronchitis",
    category: "Respiratory",
    definition: "Inflammation of the lining of the bronchial tubes, which carry air to and from the lungs.",
    frequency: 460,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["chest cold"]
  },
  {
    term: "epilepsy",
    category: "Neurology",
    definition: "A chronic neurological disorder characterized by recurrent unprovoked seizures.",
    frequency: 455,
    sourceName: "World Health Organization (WHO)",
    aliases: ["seizure disorder"]
  },
  {
    term: "hyperlipidemia",
    category: "Cardiology",
    definition: "Elevated levels of lipids such as cholesterol or triglycerides in the bloodstream.",
    frequency: 450,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["high cholesterol", "elevated blood lipids"]
  },
  {
    term: "atherosclerosis",
    category: "Cardiology",
    definition: "A progressive condition in which plaque builds up inside the arteries, narrowing blood flow.",
    frequency: 440,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["hardening of the arteries", "arterial plaque"]
  },
  {
    term: "leukemia",
    category: "Hematology",
    definition: "A cancer of blood-forming tissues, including bone marrow and the lymphatic system.",
    frequency: 435,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["blood cell cancer"]
  },
  {
    term: "sinusitis",
    category: "Otolaryngology",
    definition: "Inflammation or swelling of the tissue lining the paranasal sinuses.",
    frequency: 430,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["sinus infection"]
  },
  {
    term: "cataract",
    category: "Ophthalmology",
    definition: "A clouding of the normally clear natural lens of the eye, leading to blurred vision.",
    frequency: 430,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["cloudy eye lens"]
  },
  {
    term: "psoriasis",
    category: "Dermatology",
    definition: "An immune-mediated skin condition that speeds up skin cell turnover, forming scaly plaques.",
    frequency: 425,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["scaly skin plaques"]
  },
  {
    term: "appendicitis",
    category: "Gastroenterology",
    definition: "Acute inflammation of the appendix, typically causing pain in the lower right abdomen.",
    frequency: 420,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["inflamed appendix"]
  },
  {
    term: "vertigo",
    category: "Neurology",
    definition: "A sensation of spinning or movement when stationary, often linked to inner ear or vestibular dysfunction.",
    frequency: 415,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["spinning dizziness"]
  },
  {
    term: "hypothyroidism",
    category: "Endocrinology",
    definition: "A disorder in which the thyroid gland does not produce sufficient thyroid hormones.",
    frequency: 410,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["underactive thyroid"]
  },
  {
    term: "gout",
    category: "Rheumatology",
    definition: "A form of inflammatory arthritis caused by urate crystal accumulation in joints.",
    frequency: 410,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["uric acid arthritis"]
  },
  {
    term: "sciatica",
    category: "Neurology",
    definition: "Pain radiating along the path of the sciatic nerve from the lower back down one leg.",
    frequency: 405,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["sciatic nerve pain"]
  },
  {
    term: "migraine",
    category: "Neurology",
    definition: "A neurological condition typically causing recurring moderate-to-severe throbbing headache, often accompanied by nausea or light sensitivity.",
    frequency: 400,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["migraine headache"]
  },
  {
    term: "meningitis",
    category: "Neurology",
    definition: "Inflammation of the protective membranes covering the brain and spinal cord.",
    frequency: 395,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["meningeal inflammation"]
  },
  {
    term: "gastritis",
    category: "Gastroenterology",
    definition: "Inflammation of the protective lining of the stomach.",
    frequency: 390,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["stomach lining inflammation"]
  },
  {
    term: "lupus",
    category: "Immunology",
    definition: "A chronic autoimmune disease in which the immune system attacks healthy tissues and organs.",
    frequency: 390,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["systemic lupus erythematosus"]
  },
  {
    term: "neuropathy",
    category: "Neurology",
    definition: "Damage or dysfunction of one or more peripheral nerves causing numbness, tingling, or weakness.",
    frequency: 385,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["nerve damage", "peripheral neuropathy"]
  },
  {
    term: "pharyngitis",
    category: "Respiratory",
    definition: "Inflammation of the pharynx at the back of the throat, typically causing sore throat.",
    frequency: 380,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["sore throat", "throat inflammation"]
  },
  {
    term: "glaucoma",
    category: "Ophthalmology",
    definition: "A group of eye conditions that damage the optic nerve, often associated with elevated intraocular pressure.",
    frequency: 380,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["high eye pressure"]
  },
  {
    term: "thrombosis",
    category: "Hematology",
    definition: "Formation of a blood clot inside a blood vessel that obstructs normal blood circulation.",
    frequency: 375,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["blood clot"]
  },
  {
    term: "osteoporosis",
    category: "Orthopedics",
    definition: "A bone disease that reduces bone mineral density and mass, increasing bone fragility and fracture risk.",
    frequency: 370,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["low bone density", "brittle bones"]
  },
  {
    term: "melanoma",
    category: "Dermatology",
    definition: "A serious form of skin cancer that develops in pigment-producing melanocyte cells.",
    frequency: 365,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["skin cancer melanoma"]
  },
  {
    term: "hypotension",
    category: "Cardiology",
    definition: "Abnormally low arterial blood pressure that may reduce blood flow to vital organs.",
    frequency: 360,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["low blood pressure"]
  },
  {
    term: "gallstones",
    category: "Gastroenterology",
    definition: "Hardened deposits of digestive fluid that can form inside the gallbladder.",
    frequency: 355,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["cholelithiasis"]
  },
  {
    term: "hyperthyroidism",
    category: "Endocrinology",
    definition: "A condition in which the thyroid gland produces excessive amounts of thyroid hormones.",
    frequency: 350,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["overactive thyroid"]
  },
  {
    term: "anaphylaxis",
    category: "Immunology",
    definition: "A rapid, severe, and potentially life-threatening systemic allergic reaction.",
    frequency: 350,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["severe allergic reaction"]
  },
  {
    term: "cirrhosis",
    category: "Gastroenterology",
    definition: "Late-stage scarring (fibrosis) of the liver resulting from chronic liver disease or injury.",
    frequency: 345,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["liver scarring"]
  },
  {
    term: "conjunctivitis",
    category: "Ophthalmology",
    definition: "Inflammation or infection of the conjunctiva, the transparent membrane lining the eyelid and eyeball.",
    frequency: 340,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["pink eye"]
  },
  {
    term: "tendinitis",
    category: "Orthopedics",
    definition: "Inflammation or irritation of a tendon, the thick fibrous cord attaching muscle to bone.",
    frequency: 340,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["tendon inflammation"]
  },
  {
    term: "colitis",
    category: "Gastroenterology",
    definition: "Inflammation of the inner lining of the large intestine (colon).",
    frequency: 335,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["colon inflammation"]
  },
  {
    term: "emphysema",
    category: "Respiratory",
    definition: "A chronic lung condition involving gradual destruction of the alveoli, reducing oxygen exchange.",
    frequency: 330,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["alveolar damage"]
  },
  {
    term: "pancreatitis",
    category: "Gastroenterology",
    definition: "Inflammation of the pancreas occurring when digestive enzymes become activated within the organ.",
    frequency: 325,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["pancreas inflammation"]
  },
  {
    term: "cardiomyopathy",
    category: "Cardiology",
    definition: "A disease of the heart muscle that makes it harder for the heart to pump blood efficiently.",
    frequency: 320,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["heart muscle disease"]
  },
  {
    term: "celiac",
    category: "Gastroenterology",
    definition: "An autoimmune reaction to dietary gluten that damages the lining of the small intestine.",
    frequency: 315,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["celiac disease", "gluten intolerance"]
  },
  {
    term: "tachycardia",
    category: "Cardiology",
    definition: "An abnormally rapid resting heart rate, typically above 100 beats per minute in adults.",
    frequency: 310,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["fast heart rate", "rapid heartbeat"]
  },
  {
    term: "dermatitis",
    category: "Dermatology",
    definition: "General inflammation of the skin resulting in redness, itching, swelling, or rash.",
    frequency: 300,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["skin inflammation", "eczema"]
  },
  {
    term: "alopecia",
    category: "Dermatology",
    definition: "Partial or complete hair loss from the scalp or other areas of the body.",
    frequency: 295,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["hair loss"]
  },
  {
    term: "bradycardia",
    category: "Cardiology",
    definition: "A slower-than-normal resting heart rate, generally fewer than 60 beats per minute in adults.",
    frequency: 290,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["slow heart rate"]
  },
  {
    term: "urticaria",
    category: "Dermatology",
    definition: "Raised, itchy welts on the skin often triggered by allergic reactions or physical stimuli.",
    frequency: 285,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["hives"]
  },
  {
    term: "nephritis",
    category: "Nephrology",
    definition: "Inflammation of the kidneys that can impair filtration of waste and excess fluid.",
    frequency: 280,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["kidney inflammation"]
  },
  {
    term: "hemophilia",
    category: "Hematology",
    definition: "A rare inherited bleeding disorder in which blood does not clot properly due to clotting factor deficiency.",
    frequency: 270,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["blood clotting disorder"]
  },
  {
    term: "pleurisy",
    category: "Respiratory",
    definition: "Inflammation of the pleura, the membranes surrounding the lungs and lining the chest cavity.",
    frequency: 240,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["pleural inflammation"]
  }
];

/**
 * Populates the database idempotently inside a transaction with verified
 * medical sources, terms, and aliases.
 *
 * @param {import("better-sqlite3").Database} db - Open SQLite connection.
 * @returns {{ sourcesCount: number, termsCount: number, aliasesCount: number }}
 */
export function seedDatabase(db) {
  const insertSource = db.prepare(
    "INSERT OR IGNORE INTO sources (name, url) VALUES (?, ?)"
  );
  const selectSourceId = db.prepare(
    "SELECT id FROM sources WHERE name = ?"
  );
  const insertTerm = db.prepare(
    `INSERT OR IGNORE INTO medical_terms (term, category, definition, frequency, source_id)
     VALUES (?, ?, ?, ?, ?)`
  );
  const selectTermId = db.prepare(
    "SELECT id FROM medical_terms WHERE term = ?"
  );
  const insertAlias = db.prepare(
    "INSERT OR IGNORE INTO medical_aliases (term_id, alias) VALUES (?, ?)"
  );

  const runSeed = db.transaction(() => {
    const sourceIdsByName = new Map();

    for (const source of VERIFIED_SOURCES) {
      insertSource.run(source.name, source.url);
      const row = selectSourceId.get(source.name);
      sourceIdsByName.set(source.name, row.id);
    }

    for (const entry of VERIFIED_TERMS) {
      const sourceId = sourceIdsByName.get(entry.sourceName) ?? null;
      insertTerm.run(entry.term, entry.category, entry.definition, entry.frequency, sourceId);
      const termRow = selectTermId.get(entry.term);

      for (const alias of entry.aliases ?? []) {
        insertAlias.run(termRow.id, alias);
      }
    }

    const sourcesCount = db.prepare("SELECT COUNT(*) AS count FROM sources").get().count;
    const termsCount = db.prepare("SELECT COUNT(*) AS count FROM medical_terms").get().count;
    const aliasesCount = db.prepare("SELECT COUNT(*) AS count FROM medical_aliases").get().count;

    return { sourcesCount, termsCount, aliasesCount };
  });

  return runSeed();
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase() ===
    fileURLToPath(import.meta.url).toLowerCase();

if (isDirectExecution) {
  const db = createDatabase();
  try {
    const summary = seedDatabase(db);
    console.log(
      `Seeded MedSearch database: ${summary.sourcesCount} sources, ${summary.termsCount} terms, ${summary.aliasesCount} aliases.`
    );
  } finally {
    db.close();
  }
}
