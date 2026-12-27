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
  },
  {
    name: "National Institute of Neurological Disorders and Stroke (NINDS)",
    url: "https://www.ninds.nih.gov/"
  },
  {
    name: "National Institute of Mental Health (NIMH)",
    url: "https://www.nimh.nih.gov/"
  },
  {
    name: "National Institute of Allergy and Infectious Diseases (NIAID)",
    url: "https://www.niaid.nih.gov/"
  },
  {
    name: "National Cancer Institute (NCI)",
    url: "https://www.cancer.gov/"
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
    aliases: ["high blood pressure", "elevated blood pressure", "high bp"]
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
    term: "depression",
    category: "Psychiatry",
    definition: "A mood disorder causing persistent sadness, loss of interest, and physical or cognitive symptoms that interfere with daily functioning.",
    frequency: 640,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["major depressive disorder", "clinical depression"]
  },
  {
    term: "anxiety",
    category: "Psychiatry",
    definition: "A mental health condition marked by persistent, excessive fear, worry, or physical tension that disrupts everyday activities.",
    frequency: 630,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["generalized anxiety disorder", "chronic worry"]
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
    term: "stroke",
    category: "Neurology",
    definition: "An acute medical emergency occurring when blood supply to part of the brain is interrupted or a cerebral vessel ruptures.",
    frequency: 610,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["brain attack", "cerebrovascular accident"]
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
    term: "myocardial infarction",
    category: "Cardiology",
    definition: "Permanent damage to heart muscle caused by sudden blockage of blood flow through a coronary artery.",
    frequency: 570,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["heart attack", "coronary thrombosis"]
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
    term: "urinary tract infection",
    category: "Nephrology",
    definition: "A bacterial infection affecting any part of the urinary system, most commonly the bladder or urethra.",
    frequency: 545,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["uti", "bladder infection"]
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
    term: "copd",
    category: "Respiratory",
    definition: "Chronic obstructive pulmonary disease, a progressive inflammatory lung condition causing obstructed airflow and breathing difficulty.",
    frequency: 525,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["chronic obstructive pulmonary disease", "smoker lung disease"]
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
    term: "heart failure",
    category: "Cardiology",
    definition: "A chronic condition in which the heart muscle cannot pump blood efficiently enough to meet the body's oxygen demands.",
    frequency: 515,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["congestive heart failure", "weak heart pumping"]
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
    term: "osteoarthritis",
    category: "Rheumatology",
    definition: "A degenerative joint condition in which protective cartilage covering bone ends wears down over time.",
    frequency: 510,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["degenerative joint disease", "wear and tear arthritis"]
  },
  {
    term: "gerd",
    category: "Gastroenterology",
    definition: "Gastroesophageal reflux disease, occurring when stomach acid repeatedly flows back into the esophagus.",
    frequency: 505,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["acid reflux", "chronic heartburn"]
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
    term: "alzheimer disease",
    category: "Neurology",
    definition: "A progressive neurodegenerative disorder that gradually impairs memory, thinking, and daily independent function.",
    frequency: 495,
    sourceName: "National Institute of Neurological Disorders and Stroke (NINDS)",
    aliases: ["alzheimers", "progressive memory loss"]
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
    term: "chronic kidney disease",
    category: "Nephrology",
    definition: "Long-term structural or functional kidney damage leading to gradual loss of waste and fluid filtration.",
    frequency: 485,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["ckd", "kidney failure", "renal insufficiency"]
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
    term: "kidney stones",
    category: "Nephrology",
    definition: "Hard mineral and salt deposits that form inside the kidneys and can cause severe pain when passing through the urinary tract.",
    frequency: 475,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["renal calculi", "nephrolithiasis"]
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
    term: "dementia",
    category: "Neurology",
    definition: "A clinical syndrome involving progressive deterioration in memory, reasoning, communication, and daily functioning.",
    frequency: 470,
    sourceName: "World Health Organization (WHO)",
    aliases: ["cognitive decline", "memory impairment"]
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
    term: "atrial fibrillation",
    category: "Cardiology",
    definition: "A rapid, irregular heart rhythm originating in the upper chambers of the heart that increases stroke risk.",
    frequency: 465,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["afib", "irregular heart rhythm"]
  },
  {
    term: "rheumatoid arthritis",
    category: "Rheumatology",
    definition: "A chronic autoimmune condition in which the immune system attacks joint linings, causing painful swelling and deformity.",
    frequency: 465,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["autoimmune joint disease"]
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
    term: "allergic rhinitis",
    category: "Immunology",
    definition: "Inflammation of the nasal passages caused by an immune reaction to airborne allergens such as pollen or dust mites.",
    frequency: 460,
    sourceName: "National Institute of Allergy and Infectious Diseases (NIAID)",
    aliases: ["hay fever", "seasonal allergies"]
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
    term: "sleep apnea",
    category: "Respiratory",
    definition: "A sleep disorder characterized by repeated pauses and resumptions of breathing during sleep.",
    frequency: 455,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["obstructive sleep apnea", "breathing pauses during sleep"]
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
    term: "dengue",
    category: "Infectious Disease",
    definition: "A mosquito-borne viral infection causing high fever, severe headache, body aches, and rash.",
    frequency: 450,
    sourceName: "World Health Organization (WHO)",
    aliases: ["breakbone fever", "dengue fever"]
  },
  {
    term: "angina",
    category: "Cardiology",
    definition: "Chest pain or discomfort triggered when heart muscle receives temporarily reduced oxygen-rich blood flow.",
    frequency: 445,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["chest pain", "angina pectoris"]
  },
  {
    term: "irritable bowel syndrome",
    category: "Gastroenterology",
    definition: "A functional gastrointestinal disorder causing abdominal cramping, bloating, and altered bowel habits.",
    frequency: 445,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["ibs", "spastic colon"]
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
    term: "adhd",
    category: "Psychiatry",
    definition: "Attention-deficit/hyperactivity disorder, a neurodevelopmental condition marked by inattention, hyperactivity, or impulsivity.",
    frequency: 440,
    sourceName: "National Institute of Mental Health (NIMH)",
    aliases: ["attention deficit hyperactivity disorder"]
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
    term: "parkinson disease",
    category: "Neurology",
    definition: "A progressive nervous system movement disorder causing tremor, stiffness, and slowed motion.",
    frequency: 435,
    sourceName: "National Institute of Neurological Disorders and Stroke (NINDS)",
    aliases: ["parkinsons", "shaking palsy"]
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
    term: "shingles",
    category: "Infectious Disease",
    definition: "A painful blistering rash caused by reactivation of the varicella-zoster virus in nerve pathways.",
    frequency: 430,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["herpes zoster"]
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
    term: "lymphoma",
    category: "Oncology",
    definition: "A cancer originating in lymphocytes of the lymphatic system, which helps defend against infection.",
    frequency: 420,
    sourceName: "National Cancer Institute (NCI)",
    aliases: ["lymphatic cancer", "hodgkin lymphoma"]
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
    term: "bipolar disorder",
    category: "Psychiatry",
    definition: "A mental health condition characterized by pronounced shifts in mood, energy, and activity levels.",
    frequency: 415,
    sourceName: "National Institute of Mental Health (NIMH)",
    aliases: ["manic depression"]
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
    term: "concussion",
    category: "Neurology",
    definition: "A mild traumatic brain injury caused by a bump, blow, or jolt that disrupts normal brain function.",
    frequency: 410,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["mild traumatic brain injury"]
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
    term: "ptsd",
    category: "Psychiatry",
    definition: "Post-traumatic stress disorder, a condition that can develop after experiencing or witnessing a traumatic event.",
    frequency: 405,
    sourceName: "National Institute of Mental Health (NIMH)",
    aliases: ["post-traumatic stress disorder", "trauma stress"]
  },
  {
    term: "tinnitus",
    category: "Otolaryngology",
    definition: "Perception of ringing, buzzing, or hissing sounds in one or both ears without an external sound source.",
    frequency: 405,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["ringing in ears"]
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
    term: "tonsillitis",
    category: "Otolaryngology",
    definition: "Inflammation of the tonsils, usually caused by viral or bacterial infection resulting in sore throat and swallowing pain.",
    frequency: 395,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["inflamed tonsils"]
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
    term: "multiple sclerosis",
    category: "Neurology",
    definition: "An autoimmune demyelinating disease affecting the brain and spinal cord that disrupts nerve signaling.",
    frequency: 390,
    sourceName: "National Institute of Neurological Disorders and Stroke (NINDS)",
    aliases: ["ms nerve disease"]
  },
  {
    term: "chickenpox",
    category: "Infectious Disease",
    definition: "A highly contagious viral infection caused by varicella-zoster virus producing an itchy blister-like rash.",
    frequency: 390,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["varicella"]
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
    term: "deep vein thrombosis",
    category: "Cardiology",
    definition: "Formation of a blood clot in a deep vein, most commonly within the legs.",
    frequency: 385,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["dvt", "leg vein blood clot"]
  },
  {
    term: "peptic ulcer",
    category: "Gastroenterology",
    definition: "An open sore developing on the inside lining of the stomach or the upper small intestine.",
    frequency: 385,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["stomach ulcer", "gastric ulcer"]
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
    term: "fibromyalgia",
    category: "Rheumatology",
    definition: "A chronic disorder characterized by widespread musculoskeletal pain, fatigue, and sleep or mood disturbances.",
    frequency: 380,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["widespread musculoskeletal pain"]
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
    term: "pulmonary embolism",
    category: "Respiratory",
    definition: "A sudden blockage in a lung artery, usually caused by a blood clot traveling from the legs.",
    frequency: 370,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["lung blood clot"]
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
    term: "crohn disease",
    category: "Gastroenterology",
    definition: "A chronic inflammatory bowel disease that can affect any segment of the digestive tract.",
    frequency: 365,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["crohns", "inflammatory bowel disease"]
  },
  {
    term: "typhoid",
    category: "Infectious Disease",
    definition: "A systemic bacterial infection caused by Salmonella Typhi, usually spread through contaminated food or water.",
    frequency: 365,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["typhoid fever", "enteric fever"]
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
    term: "carpal tunnel syndrome",
    category: "Neurology",
    definition: "Compression of the median nerve as it passes through the wrist, causing hand numbness or tingling.",
    frequency: 360,
    sourceName: "National Institute of Neurological Disorders and Stroke (NINDS)",
    aliases: ["wrist nerve compression"]
  },
  {
    term: "cellulitis",
    category: "Dermatology",
    definition: "A bacterial infection of deeper skin layers causing redness, swelling, warmth, and tenderness.",
    frequency: 360,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["bacterial skin infection"]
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
    term: "obsessive compulsive disorder",
    category: "Psychiatry",
    definition: "A chronic mental health disorder featuring recurring intrusive thoughts (obsessions) and repetitive behaviors (compulsions).",
    frequency: 355,
    sourceName: "National Institute of Mental Health (NIMH)",
    aliases: ["ocd"]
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
    term: "lyme disease",
    category: "Infectious Disease",
    definition: "A tick-borne bacterial infection caused by Borrelia burgdorferi, often beginning with a characteristic rash.",
    frequency: 350,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["tick borne borreliosis"]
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
    term: "rosacea",
    category: "Dermatology",
    definition: "A chronic inflammatory skin disorder causing persistent central facial redness and visible blood vessels.",
    frequency: 345,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["facial redness"]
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
    term: "diverticulitis",
    category: "Gastroenterology",
    definition: "Inflammation or infection of small pouches (diverticula) that can form in the walls of the intestines.",
    frequency: 330,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["intestinal pouch inflammation"]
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
    term: "laryngitis",
    category: "Respiratory",
    definition: "Inflammation of the larynx (voice box) from overuse, irritation, or infection causing hoarseness or voice loss.",
    frequency: 325,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["hoarse voice", "voice box inflammation"]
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
    term: "benign prostatic hyperplasia",
    category: "Nephrology",
    definition: "Non-cancerous enlargement of the prostate gland in aging men that can obstruct urinary flow.",
    frequency: 320,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["bph", "enlarged prostate"]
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
    term: "mononucleosis",
    category: "Infectious Disease",
    definition: "A contagious viral illness, most commonly caused by Epstein-Barr virus, causing fever, sore throat, and fatigue.",
    frequency: 315,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["mono", "kissing disease"]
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
    term: "vitiligo",
    category: "Dermatology",
    definition: "An autoimmune skin condition causing loss of melanocytes, leading to patchy skin depigmentation.",
    frequency: 310,
    sourceName: "MedlinePlus (NIH)",
    aliases: ["skin pigment loss"]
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
    term: "pericarditis",
    category: "Cardiology",
    definition: "Swelling and irritation of the thin sac-like membrane surrounding the heart (pericardium).",
    frequency: 295,
    sourceName: "National Heart, Lung, and Blood Institute (NHLBI)",
    aliases: ["heart sac inflammation"]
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
    term: "impetigo",
    category: "Dermatology",
    definition: "A superficial, contagious bacterial skin infection common in children causing honey-colored crusted sores.",
    frequency: 285,
    sourceName: "Centers for Disease Control and Prevention (CDC)",
    aliases: ["contagious skin sores"]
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
    term: "pyelonephritis",
    category: "Nephrology",
    definition: "A bacterial urinary tract infection that ascends from the bladder to affect one or both kidneys.",
    frequency: 275,
    sourceName: "National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)",
    aliases: ["kidney infection"]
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

export const VERIFIED_DOCUMENTS = [
  {
    term: "diabetes",
    title: "Diabetes Mellitus — Clinical Topic Guide",
    category: "Endocrinology",
    documentType: "Clinical Guide",
    summary: "Overview of Type 1, Type 2, and gestational diabetes, explaining blood glucose regulation, insulin action, and long-term vascular risks.",
    keyPoints: [
      "Characterized by elevated blood glucose from impaired insulin production or action",
      "Commonly evaluated with fasting plasma glucose, HbA1c, or oral glucose tolerance tests",
      "Managed via nutrition, physical activity, glucose monitoring, and targeted medications"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/diabetesmellitus.html"
  },
  {
    term: "diabetes",
    title: "Diabetes Global Fact Sheet",
    category: "Endocrinology",
    documentType: "WHO Fact Sheet",
    summary: "World Health Organization reference covering global prevalence, major subtypes, prevention strategies, and complication screening.",
    keyPoints: [
      "Uncontrolled hyperglycemia over time damages nerves and blood vessels",
      "Lifestyle measures reduce or delay onset of Type 2 diabetes",
      "Early diagnosis and blood pressure/lipid control prevent kidney and eye complications"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/diabetes"
  },
  {
    term: "hypertension",
    title: "High Blood Pressure (Hypertension) — Health Topic",
    category: "Cardiology",
    documentType: "Clinical Guide",
    summary: "Comprehensive patient and clinical overview of arterial hypertension, blood pressure staging, and cardiovascular risk reduction.",
    keyPoints: [
      "Often asymptomatic ('silent killer') until target organs are strained",
      "Increases long-term risk of coronary artery disease, stroke, and kidney disease",
      "Managed through sodium reduction, exercise, weight control, and antihypertensive therapy"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/highbloodpressure.html"
  },
  {
    term: "hypertension",
    title: "Cardiovascular Diseases (CVDs) Fact Sheet",
    category: "Cardiology",
    documentType: "WHO Fact Sheet",
    summary: "Global epidemiological summary of cardiovascular disorders including hypertension, coronary heart disease, and stroke prevention.",
    keyPoints: [
      "High blood pressure is a leading modifiable cardiovascular risk factor",
      "Tobacco cessation, reduced salt intake, and regular physical activity lower risk",
      "Primary healthcare screening helps detect high-risk individuals early"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)"
  },
  {
    term: "asthma",
    title: "Asthma — Clinical Overview & Triggers",
    category: "Respiratory",
    documentType: "Clinical Guide",
    summary: "Explains chronic airway inflammation, bronchospasm triggers, diagnostic spirometry, and controller vs rescue inhaler therapy.",
    keyPoints: [
      "Presents with wheezing, shortness of breath, chest tightness, and cough",
      "Triggered by allergens, respiratory viruses, cold air, smoke, or exercise",
      "Inhaled corticosteroids reduce baseline airway inflammation"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/asthma.html"
  },
  {
    term: "asthma",
    title: "Asthma Global Fact Sheet",
    category: "Respiratory",
    documentType: "WHO Fact Sheet",
    summary: "WHO clinical and public health guidance on chronic asthma burden across children and adults and inhaled therapy access.",
    keyPoints: [
      "Affects both children and adults as one of the most common noncommunicable lung diseases",
      "Avoidance of indoor/outdoor pollutants and tobacco smoke reduces flare-ups",
      "Written asthma action plans help patients respond early to worsening symptoms"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/asthma"
  },
  {
    term: "pneumonia",
    title: "Pneumonia — Causes, Symptoms & Care",
    category: "Respiratory",
    documentType: "Clinical Guide",
    summary: "Details bacterial, viral, and fungal lung infections affecting alveolar sacs, diagnostic imaging, and vaccination prevention.",
    keyPoints: [
      "Causes cough, fever, chills, chest discomfort, and labored breathing",
      "Higher risk in infants, older adults, and patients with chronic heart or lung conditions",
      "Pneumococcal and influenza vaccines lower severe pneumonia risk"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/pneumonia.html"
  },
  {
    term: "bronchitis",
    title: "Acute and Chronic Bronchitis Guide",
    category: "Respiratory",
    documentType: "Clinical Guide",
    summary: "Distinguishes short-term viral acute bronchitis from long-term smoking-related chronic bronchitis.",
    keyPoints: [
      "Hallmark symptom is a persistent mucus-producing cough",
      "Most acute cases follow viral upper respiratory infections",
      "Smoking cessation is essential for preventing chronic airway damage"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/bronchitis.html"
  },
  {
    term: "copd",
    title: "Chronic Obstructive Pulmonary Disease (COPD) Guide",
    category: "Respiratory",
    documentType: "Clinical Guide",
    summary: "Overview of emphysema and chronic bronchitis spectrum, pulmonary function testing, bronchodilators, and pulmonary rehabilitation.",
    keyPoints: [
      "Causes progressive airflow limitation and exertional dyspnea",
      "Tobacco smoke and occupational dust/fumes are major drivers",
      "Diagnosed definitively using spirometry"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/copd.html"
  },
  {
    term: "copd",
    title: "COPD Global Fact Sheet",
    category: "Respiratory",
    documentType: "WHO Fact Sheet",
    summary: "WHO clinical summary covering global COPD morbidity, indoor biomass smoke exposure, and exacerbation management.",
    keyPoints: [
      "Third leading cause of death worldwide according to WHO estimates",
      "Early smoking cessation and clean air interventions slow progression",
      "Vaccinations and inhaled bronchodilators reduce flare-ups"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/chronic-obstructive-pulmonary-disease-(copd)"
  },
  {
    term: "migraine",
    title: "Migraine — Symptoms, Triggers & Relief",
    category: "Neurology",
    documentType: "Clinical Guide",
    summary: "Covers migraine phases (prodrome, aura, headache, postdrome), common triggers, and acute vs preventive medications.",
    keyPoints: [
      "Typically presents with throbbing unilateral pain, nausea, and photophobia",
      "Some patients experience visual or sensory aura prior to headache onset",
      "Trigger tracking, hydration, and preventive therapy lower attack frequency"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/migraine.html"
  },
  {
    term: "stroke",
    title: "Stroke — Warning Signs & Emergency Care",
    category: "Neurology",
    documentType: "Clinical Guide",
    summary: "Explains ischemic and hemorrhagic stroke mechanisms, urgent warning signs, and rapid emergency intervention.",
    keyPoints: [
      "Sudden facial droop, arm weakness, or speech difficulty requires immediate emergency care",
      "Ischemic strokes result from blocked blood flow; hemorrhagic strokes from bleeding",
      "Blood pressure, diabetes, and atrial fibrillation control substantially lower stroke risk"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/stroke.html"
  },
  {
    term: "epilepsy",
    title: "Epilepsy & Seizure Disorders — Health Topic",
    category: "Neurology",
    documentType: "Clinical Guide",
    summary: "Reviews focal and generalized seizures, EEG evaluation, antiseizure medications, and seizure safety precautions.",
    keyPoints: [
      "Defined by recurrent, unprovoked seizures due to abnormal cortical firing",
      "Electroencephalogram (EEG) and neuroimaging assist classification",
      "Consistent antiseizure medication controls seizures in most patients"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/epilepsy.html"
  },
  {
    term: "epilepsy",
    title: "Epilepsy Global Fact Sheet",
    category: "Neurology",
    documentType: "WHO Fact Sheet",
    summary: "WHO clinical overview addressing global epilepsy care gaps, preventable causes, and seizure control outcomes.",
    keyPoints: [
      "Up to 70% of people living with epilepsy could become seizure-free with proper treatment",
      "Preventable causes include head injury, perinatal trauma, and CNS infections",
      "Reducing stigma improves access to timely neurological care"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/epilepsy"
  },
  {
    term: "dementia",
    title: "Dementia Global Fact Sheet",
    category: "Neurology",
    documentType: "WHO Fact Sheet",
    summary: "WHO summary of dementia syndromes including Alzheimer disease, vascular dementia, risk reduction, and caregiver support.",
    keyPoints: [
      "Affects memory, thinking, orientation, and capacity for daily living",
      "Alzheimer disease is the most common underlying cause",
      "Cardiovascular health, physical activity, and social engagement support brain health"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/dementia"
  },
  {
    term: "heart failure",
    title: "Heart Failure — Diagnosis & Management",
    category: "Cardiology",
    documentType: "Clinical Guide",
    summary: "Describes systolic and diastolic heart failure, fluid congestion symptoms, echocardiography, and guideline-directed therapy.",
    keyPoints: [
      "Common symptoms include shortness of breath, fatigue, and ankle/leg swelling",
      "Often develops secondary to coronary artery disease or longstanding hypertension",
      "Daily weight monitoring and medication adherence reduce hospitalizations"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/heartfailure.html"
  },
  {
    term: "anemia",
    title: "Anemia — Types, Diagnosis & Treatment",
    category: "Hematology",
    documentType: "Clinical Guide",
    summary: "Covers iron-deficiency, vitamin-deficiency, hemolytic, and chronic-disease anemias alongside complete blood count evaluation.",
    keyPoints: [
      "Reduces oxygen delivery, causing fatigue, pallor, dizziness, and dyspnea",
      "Iron deficiency is the most prevalent nutritional cause globally",
      "Treatment depends on identifying the underlying cause of low hemoglobin"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/anemia.html"
  },
  {
    term: "arthritis",
    title: "Arthritis — Joint Disorders Overview",
    category: "Rheumatology",
    documentType: "Clinical Guide",
    summary: "Surveys major arthritis forms including osteoarthritis, rheumatoid arthritis, and gout, focusing on joint protection and mobility.",
    keyPoints: [
      "Causes joint pain, stiffness, warmth, and reduced range of motion",
      "Low-impact physical therapy helps maintain joint strength",
      "Early diagnosis helps limit structural joint damage in inflammatory forms"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/arthritis.html"
  },
  {
    term: "osteoporosis",
    title: "Osteoporosis — Bone Density & Fracture Prevention",
    category: "Orthopedics",
    documentType: "Clinical Guide",
    summary: "Explains DEXA bone density screening, calcium and vitamin D nutrition, weight-bearing exercise, and fracture prevention.",
    keyPoints: [
      "Bone loss often progresses silently until a low-trauma fracture occurs",
      "DEXA scans measure bone mineral density at the hip and spine",
      "Weight-bearing exercise and fall-prevention reduce hip and vertebral fractures"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/osteoporosis.html"
  },
  {
    term: "appendicitis",
    title: "Appendicitis — Acute Abdominal Evaluation",
    category: "Gastroenterology",
    documentType: "Clinical Guide",
    summary: "Outlines classic periumbilical-to-right-lower-quadrant abdominal pain, perforation risk, and prompt surgical assessment.",
    keyPoints: [
      "Pain typically migrates to the lower right abdomen and worsens with movement",
      "Often accompanied by nausea, loss of appetite, and low-grade fever",
      "Requires prompt medical evaluation to prevent appendix rupture"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/appendicitis.html"
  },
  {
    term: "hepatitis",
    title: "Hepatitis — Viral & Non-Viral Liver Inflammation",
    category: "Gastroenterology",
    documentType: "Clinical Guide",
    summary: "Compares Hepatitis A, B, and C transmission routes, liver enzyme testing, vaccination, and antiviral options.",
    keyPoints: [
      "Can cause jaundice, fatigue, dark urine, and right upper abdominal discomfort",
      "Hepatitis A and B are vaccine-preventable infections",
      "Chronic viral hepatitis can progress to cirrhosis if untreated"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/hepatitis.html"
  },
  {
    term: "hepatitis",
    title: "Hepatitis B Fact Sheet",
    category: "Gastroenterology",
    documentType: "WHO Fact Sheet",
    summary: "WHO clinical and immunization overview detailing Hepatitis B transmission, chronic liver risk, and birth-dose vaccination.",
    keyPoints: [
      "Transmitted through exposure to infected blood or body fluids",
      "Safe and effective Hepatitis B vaccines provide long-term protection",
      "Antiviral therapy suppresses viral replication in chronic infection"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/hepatitis-b"
  },
  {
    term: "hypothyroidism",
    title: "Hypothyroidism — Thyroid Hormone Deficiency",
    category: "Endocrinology",
    documentType: "Clinical Guide",
    summary: "Explains underactive thyroid gland causes (including Hashimoto thyroiditis), TSH testing, and levothyroxine replacement.",
    keyPoints: [
      "Slows metabolism, causing fatigue, cold intolerance, weight gain, and dry skin",
      "Evaluated via serum TSH and free T4 blood tests",
      "Effectively managed with daily thyroid hormone replacement"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/hypothyroidism.html"
  },
  {
    term: "dermatitis",
    title: "Dermatitis & Eczema — Skin Inflammation Guide",
    category: "Dermatology",
    documentType: "Clinical Guide",
    summary: "Covers atopic, contact, and seborrheic dermatitis, skin barrier restoration, irritant avoidance, and topical treatments.",
    keyPoints: [
      "Presents with itchy, inflamed, dry, or blistered patches of skin",
      "Contact dermatitis results from direct irritant or allergen exposure",
      "Fragrance-free moisturizers and gentle skin care help protect the barrier"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/dermatitis.html"
  },
  {
    term: "psoriasis",
    title: "Psoriasis — Immune Skin Disorder Guide",
    category: "Dermatology",
    documentType: "Clinical Guide",
    summary: "Reviews plaque psoriasis pathophysiology, joint associations (psoriatic arthritis), topical therapies, phototherapy, and biologics.",
    keyPoints: [
      "Accelerated skin cell turnover produces thick red plaques with silvery scales",
      "Commonly affects elbows, knees, scalp, and lower back",
      "A subset of patients also develop inflammatory joint symptoms"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/psoriasis.html"
  },
  {
    term: "glaucoma",
    title: "Glaucoma — Optic Nerve Protection",
    category: "Ophthalmology",
    documentType: "Clinical Guide",
    summary: "Discusses open-angle and angle-closure glaucoma, intraocular pressure testing, and vision-preserving eye drops.",
    keyPoints: [
      "Peripheral vision loss often progresses gradually without early pain",
      "Routine dilated eye exams and pressure checks enable early detection",
      "Pressure-lowering eye drops or laser therapy protect the optic nerve"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/glaucoma.html"
  },
  {
    term: "sinusitis",
    title: "Sinusitis — Sinus Inflammation & Care",
    category: "Otolaryngology",
    documentType: "Clinical Guide",
    summary: "Compares viral vs bacterial rhinosinusitis, facial pressure symptoms, saline irrigation, and when antibiotics are warranted.",
    keyPoints: [
      "Causes nasal congestion, facial fullness, headache, and postnasal drip",
      "Most acute sinus infections are viral and resolve with supportive care",
      "Saline nasal rinses and steam help relieve sinus drainage"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/sinusitis.html"
  },
  {
    term: "chronic kidney disease",
    title: "Kidney Diseases — Renal Health & Screening",
    category: "Nephrology",
    documentType: "Clinical Guide",
    summary: "Outlines chronic kidney disease progression, eGFR and urine albumin testing, and blood pressure/glucose protection.",
    keyPoints: [
      "Diabetes and hypertension are the two leading causes of chronic kidney disease",
      "Blood creatinine (eGFR) and urine albumin tests detect early kidney stress",
      "Early intervention slows progression toward dialysis or transplant"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/kidneydiseases.html"
  },
  {
    term: "depression",
    title: "Depression — Clinical Overview & Support",
    category: "Psychiatry",
    documentType: "Clinical Guide",
    summary: "Covers depressive disorder symptoms, screening, psychotherapy, antidepressant options, and crisis support resources.",
    keyPoints: [
      "Symptoms include persistent low mood, anhedonia, fatigue, and sleep changes",
      "Both evidence-based psychotherapy and medication are effective treatments",
      "Medical evaluation rules out thyroid or nutritional contributors"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/depression.html"
  },
  {
    term: "depression",
    title: "Depressive Disorder Global Fact Sheet",
    category: "Psychiatry",
    documentType: "WHO Fact Sheet",
    summary: "WHO clinical and public-health summary on depression prevalence, contributing biological/social factors, and primary care treatment.",
    keyPoints: [
      "Distinct from ordinary everyday mood fluctuations when symptoms persist >= 2 weeks",
      "Psychological interventions like CBT and interpersonal therapy are first-line options",
      "Integrated primary care expands safe mental health support"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/depression"
  },
  {
    term: "anxiety",
    title: "Anxiety Disorders — Evaluation & Care",
    category: "Psychiatry",
    documentType: "Clinical Guide",
    summary: "Differentiates temporary stress from generalized anxiety and panic disorders, outlining behavioral therapy and medical options.",
    keyPoints: [
      "Involves persistent worry, restlessness, rapid heartbeat, or sleep disturbance",
      "Cognitive behavioral therapy builds practical coping strategies",
      "Limiting caffeine and maintaining sleep routines support treatment"
    ],
    sourceName: "MedlinePlus (NIH)",
    documentUrl: "https://medlineplus.gov/anxiety.html"
  },
  {
    term: "tuberculosis",
    title: "Tuberculosis (TB) Global Fact Sheet",
    category: "Infectious Disease",
    documentType: "WHO Fact Sheet",
    summary: "WHO reference on Mycobacterium tuberculosis airborne transmission, latent vs active TB, diagnostics, and multi-drug regimens.",
    keyPoints: [
      "Spread through airborne droplets when people with active pulmonary TB cough",
      "Curable with a standardized course of antimicrobial drugs taken as prescribed",
      "Rapid molecular testing improves early detection and reduces transmission"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis"
  },
  {
    term: "malaria",
    title: "Malaria Global Fact Sheet",
    category: "Infectious Disease",
    documentType: "WHO Fact Sheet",
    summary: "WHO summary on Plasmodium parasite transmission via Anopheles mosquitoes, diagnostic testing, vector control, and treatment.",
    keyPoints: [
      "Early symptoms include fever, chills, and headache appearing 10-15 days post-bite",
      "Prompt parasitological confirmation prevents progression to severe malaria",
      "Insecticide-treated bed nets and artemisinin-based therapies reduce mortality"
    ],
    sourceName: "World Health Organization (WHO)",
    documentUrl: "https://www.who.int/news-room/fact-sheets/detail/malaria"
  }
];

/**
 * Populates the database idempotently inside a transaction with verified
 * medical sources, terms, aliases, and reference documents.
 *
 * @param {import("better-sqlite3").Database} db - Open SQLite connection.
 * @returns {{ sourcesCount: number, termsCount: number, aliasesCount: number, documentsCount: number }}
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
  const insertDocument = db.prepare(
    `INSERT OR IGNORE INTO medical_documents
       (term_id, title, category, document_type, summary, key_points, source_name, document_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const runSeed = db.transaction(() => {
    const sourceIdsByName = new Map();
    const termIdsByName = new Map();

    for (const source of VERIFIED_SOURCES) {
      insertSource.run(source.name, source.url);
      const row = selectSourceId.get(source.name);
      sourceIdsByName.set(source.name, row.id);
    }

    for (const entry of VERIFIED_TERMS) {
      const sourceId = sourceIdsByName.get(entry.sourceName) ?? null;
      insertTerm.run(entry.term, entry.category, entry.definition, entry.frequency, sourceId);
      const termRow = selectTermId.get(entry.term);
      termIdsByName.set(entry.term, termRow.id);

      for (const alias of entry.aliases ?? []) {
        insertAlias.run(termRow.id, alias);
      }
    }

    for (const doc of VERIFIED_DOCUMENTS) {
      const termId = termIdsByName.get(doc.term) ?? null;
      insertDocument.run(
        termId,
        doc.title,
        doc.category,
        doc.documentType,
        doc.summary,
        JSON.stringify(doc.keyPoints),
        doc.sourceName,
        doc.documentUrl
      );
    }

    const sourcesCount = db.prepare("SELECT COUNT(*) AS count FROM sources").get().count;
    const termsCount = db.prepare("SELECT COUNT(*) AS count FROM medical_terms").get().count;
    const aliasesCount = db.prepare("SELECT COUNT(*) AS count FROM medical_aliases").get().count;
    const documentsCount = db.prepare("SELECT COUNT(*) AS count FROM medical_documents").get().count;

    return { sourcesCount, termsCount, aliasesCount, documentsCount };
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
      `Seeded MedSearch database: ${summary.sourcesCount} sources, ${summary.termsCount} terms, ${summary.aliasesCount} aliases, ${summary.documentsCount} documents.`
    );
  } finally {
    db.close();
  }
}
