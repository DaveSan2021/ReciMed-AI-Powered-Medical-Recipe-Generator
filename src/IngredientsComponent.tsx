import { useState, useRef } from "react";
import { uploadMedia, getIngredients, getIngredientsObject } from "./objects";
import { createIngredientAgent, callIngredientAgent } from "./aip_agents";
import type { Session } from "@osdk/foundry.aipagents";
import css from "./IngredientsComponent.module.css";
import { Spin } from 'antd';
import ImageUploadComponent from "./ImageUploadComponent";

interface IngredientsComponentProps {
  onComplete?: (results: string[]) => void;
}

function IngredientsComponent({ onComplete }: IngredientsComponentProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ingredientsResults, setIngredientsResults] = useState<string[]>([]);
  const sessionRef = useRef<Session | null>(null);
  const [activeTab, setActiveTab] = useState<number | null>(null);

  // Helper function to process uploaded images and call the API
  const processUploadedImages = async (files: File[]) => {
    if (files.length > 0) {
      setIsSubmitting(true);
      try {
        const uploadPromises = files.map(file => uploadMedia(file));
        const primaryKeys = await Promise.all(uploadPromises);
        let session: Session | null = sessionRef.current;
        if (!session) {
          session = await createIngredientAgent();
          sessionRef.current = session;
        }
        if (!session) throw new Error("Failed to create or retrieve session");
        const results = await Promise.all(
          primaryKeys.map((pk) => callIngredientAgent(session!, pk.toString()))
        );

        setIngredientsResults(results);
        setActiveTab(0);
        setIsSubmitted(true);
      } catch {
        // Optionally handle error
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setIngredientsResults([]);
    sessionRef.current = null;
  };

  return (
    <div className={css.ingredientsComponentWrapper}>
      {!isSubmitting && !isSubmitted && ingredientsResults.length === 0 && (
        <ImageUploadComponent
          onComplete={(files, hasUploaded) => {
            if (hasUploaded && files.length > 0) {
              processUploadedImages(files);
            }
          }}
        />
      )}
      {isSubmitting && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
          <Spin tip="Processing images..." size="large" />
          <h3 style={{ marginLeft: '10px', color: '#006400' }}>Generating ingredients with AI.</h3>
          <h3 style={{ marginLeft: '10px', color: '#006400' }}>This may take a few seconds...</h3>

        </div>
      )}
      {isSubmitted && ingredientsResults.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '1.5em' }}>
            <button
              type="button"
              onClick={handleReset}
              style={{ minWidth: '180px', backgroundColor: 'red' }}
            >
              Enter New Images
            </button>
            <button
              type="button"
              onClick={() => onComplete?.(ingredientsResults)}
              style={{ minWidth: '180px' }}
            >
              Accept Ingredients
            </button>
          </div>
          {ingredientsResults.length === 1 ? (
            <div className={css.verticalTabsContainer}>
              <div className={css.verticalTabPanel} style={{ width: '100%' }}>
                <h3>Image 1</h3>
                <pre className={css.markdownContent} style={{ width: '100%', maxWidth: '100%' }}>{ingredientsResults[0]}</pre>
              </div>
            </div>
          ) : (
            <div className={css.verticalTabsContainer}>
              <div className={css.verticalTabsList}>
                {ingredientsResults.map((_, idx) => (
                  <button
                    key={idx}
                    className={
                      activeTab === idx
                        ? `${css.verticalTabButton} ${css.active}`
                        : css.verticalTabButton
                    }
                    onClick={() => setActiveTab(activeTab === idx ? null : idx)}
                    type="button"
                    aria-controls={`tabpanel-${idx}`}
                    id={`tab-${idx}`}
                  >
                    Image {idx + 1}
                  </button>
                ))}
              </div>
              <div className={css.verticalTabPanel} style={{ width: '100%' }}>
                {activeTab !== null && (
                  <div
                    role="tabpanel"
                    id={`tabpanel-${activeTab}`}
                    aria-labelledby={`tab-${activeTab}`}
                    style={{ width: '100%' }}
                  >
                    <h3>Image {activeTab + 1}</h3>
                    <pre className={css.markdownContent} style={{ maxWidth: '680px' , marginTop: '2em', marginLeft: '1em', marginRight: 'auto', justifyContent: 'center', alignItems: 'center' }}>{ingredientsResults[activeTab]}</pre>
                  </div>
                )}
                {activeTab === null && (
                  <div style={{ color: '#888', fontStyle: 'italic', padding: '1em' }}>
                    Select a tab to view the result.
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default IngredientsComponent; 