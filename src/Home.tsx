import Layout from "./Layout";
import IngredientsComponent from "./IngredientsComponent";
import CuisineSelect from "./CuisineSelect";
import RestrictionsSelect from "./RestrictionsSelect";
import { useState, useEffect } from "react";
import css from "./Home.module.css";
import { getRecipeCuisines } from "./objects";
import { type Osdk } from "@osdk/client";
import { RecipeCuisine } from "@recipe-generator-new/sdk";
import { createRecipeAgent, callRecipeAgent } from "./aip_agents";
import UploadDrugs, { DrugFoodDetails } from "./UploadDrugs";
import { Spin } from 'antd';

function Home() {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2 | 3>(0);
  const [cuisines, setCuisines] = useState<Osdk.Instance<RecipeCuisine>[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCuisine, setSelectedCuisine] = useState<string>("");
  const [ingredientsResults, setIngredientsResults] = useState<string[]>([]);
  const [selectedRestrictions, setSelectedRestrictions] = useState<string[]>([]);
  const [selectedDrugs, setSelectedDrugs] = useState<string[]>([]);
  const [drugFoodDetails, setDrugFoodDetails] = useState<DrugFoodDetails>({});
  const [medicationsOutput, setMedicationsOutput] = useState<string>("");
  const [medicationsLoading, setMedicationsLoading] = useState(false);
  const [medicationsError, setMedicationsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCuisines = async () => {
      setLoading(true);
      setError(null);
      try {
        const cuisinesData = await getRecipeCuisines();
        if (cuisinesData) {
          const cuisinesArray = Array.isArray(cuisinesData) ? cuisinesData : [cuisinesData];
          setCuisines(cuisinesArray);
          if (cuisinesArray.length > 0) {
            setSelectedCuisine(""); // Default to none
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch cuisines');
      } finally {
        setLoading(false);
      }
    };
    fetchCuisines();
  }, []);

  const handleCuisineChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCuisine(event.target.value);
  };

  // Extract foods to avoid from drugFoodDetails
  const foodsToAvoidFromDrugs = Object.values(drugFoodDetails)
    .flat()
    .map(([food]) => food)
    .filter(Boolean);

  // Handler for Accept Medications
  const handleAcceptMedications = async () => {
    setMedicationsLoading(true);
    setMedicationsError(null);
    setMedicationsOutput("");
    setActiveTab(3); // Move to next tab immediately
    try {
      // Combine foods to avoid from drugs and selectedRestrictions
      const allFoods = [...foodsToAvoidFromDrugs, ...selectedRestrictions].filter(Boolean);
      const inputRestrictions = allFoods.join(", ");
      const session = await createRecipeAgent();
      // Pass all four arguments as required by callRecipeAgent
      const result = await callRecipeAgent(session, ingredientsResults.join("\n"), inputRestrictions, selectedCuisine);
      setMedicationsOutput(result);
    } catch (err) {
      setMedicationsError(err instanceof Error ? err.message : "Failed to generate recipe");
    } finally {
      setMedicationsLoading(false);
    }
  };

  const tabLabels: [string, string, string, string] = [
    "Upload Ingredients",
    "Preferences",
    "Active Medications",
    "Your Recipe"
  ];

  return (
    <Layout>
      <div className={css.tabBar}>
        {tabLabels.map((label, idx) => (
          <button
            key={label}
            className={css.tabButton + (activeTab === idx ? ' ' + css.activeTab : '')}
            onClick={() => {
              // Only allow going back, not forward
              if (idx < activeTab) setActiveTab(idx as 0 | 1 | 2 | 3);
            }}
            disabled={idx > activeTab}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={css.tabContent}>
        {activeTab === 0 && (
          <div>
            <span style={{ fontSize: '1.1em', fontWeight: 500, color: '#22c55e', letterSpacing: '0.5px' }}>Please upload up to 5 images of your groceries</span>
          <IngredientsComponent
            onComplete={(results: string[]) => {
              setIngredientsResults(results);
              setActiveTab(1);
            }}
          />
          </div>
        )}
        {activeTab === 1 && (
          <div>
            {loading && <p>Loading cuisines...</p>}
            {error && <p className={css.error}>Error: {error}</p>}
            {!loading && !error && cuisines.length > 0 && (
              <div className={css.centeredCuisine}>
                <CuisineSelect
                  cuisines={cuisines}
                  selectedCuisine={selectedCuisine}
                  onChange={handleCuisineChange}
                />
              </div>
            )}
      
            {/* Add RestrictionsSelect here, now controlled */}
            <RestrictionsSelect
              value={selectedRestrictions}
              onChange={setSelectedRestrictions}
            />
            <button
              type="button"
              className="acceptButton"
              style={{ marginTop: '2em', minWidth: '180px', height: '48px', fontSize: '1.1em', fontWeight: 700 }}
              onClick={() => setActiveTab(2)}
            >
              Next
            </button>
          </div>
        )}
        {activeTab === 2 && (
          <div>

            <UploadDrugs
              value={selectedDrugs}
              onChange={setSelectedDrugs}
              onExtractedData={setDrugFoodDetails}
            />
            <button
              type="button"
              className="acceptButton"
              style={{ marginTop: '2em', minWidth: '180px', height: '48px', fontSize: '1.1em', fontWeight: 700 }}
              onClick={handleAcceptMedications}
            >
              Accept Medications and Generate Recipe
            </button>
            {medicationsError && <p className={css.error} style={{ marginTop: 12 }}>{medicationsError}</p>}
          </div>
        )}
        {activeTab === 3 && (
          <div>
            <h2>Your Recipe</h2>
            {medicationsLoading && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                <Spin tip="Generating recipe..." size="large" />
                <h3 style={{ marginLeft: '10px', color: '#006400' }}>Generating recipe with AI.</h3>
                <h3 style={{ marginLeft: '10px', color: '#006400' }}>This may take a few seconds...</h3>
              </div>
            )}
            {medicationsError && <p className={css.error}>{medicationsError}</p>}
            {medicationsOutput && (
              <div style={{ maxWidth: '690px' , marginTop: '2em', marginLeft: '1em', marginRight: 'auto', justifyContent: 'center', alignItems: 'center' }}>
                <pre className="markdownContent">{medicationsOutput}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Home;
