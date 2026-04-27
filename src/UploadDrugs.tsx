import React, { useEffect, useState } from "react";
import { getDrugs } from "./objects";
import { Select, Button, Spin } from 'antd';
import { createMedicationAgent, callMedicationAgent } from './aip_agents';

export type DrugFoodDetails = Record<string, [string, string][]>;

function extractDrugInteractions(markdown: string): DrugFoodDetails {
  const result: DrugFoodDetails = {};
  // Split by drug sections
  const drugSections = markdown.trim().split(/\n---+\n/);
  for (const section of drugSections) {
    // Extract drug name
    const drugMatch = section.match(/\*\*DRUG:\*\*\s*(.+)/);
    if (!drugMatch) continue;
    const drug = drugMatch[1].trim().toLowerCase();
    // Extract foods to avoid
    let foodsList: string[] = [];
    const foodsSection = section.match(/\*\*FOODS TO AVOID:\*\*\n((?:- .+\n)+)/);
    if (foodsSection) {
      foodsList = foodsSection[1].split('\n').filter(Boolean).map(line => line.replace(/^- /, '').trim());
    }
    // Extract interaction details
    const detailsSection = section.match(/\*\*INTERACTION DETAILS:\*\*\n((?:- \*\*.+\*\*: .+\n?)+)/);
    const foodDetails: Record<string, string> = {};
    if (detailsSection) {
      for (const line of detailsSection[1].split('\n')) {
        const m = line.match(/- \*\*(.+)\*\*: (.+)/);
        if (m) {
          foodDetails[m[1].trim()] = m[2].trim();
        }
      }
    }
    // Build the array of [food, detail]
    const foodsWithDetails: [string, string][] = foodsList.map(food => [food, foodDetails[food] || ""]);
    result[drug] = foodsWithDetails;
  }
  return result;
}

interface UploadDrugsProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  onExtractedData?: (data: DrugFoodDetails) => void;
}

const UploadDrugs: React.FC<UploadDrugsProps> = ({ value = [], onChange, onExtractedData }) => {
  const [drugs, setDrugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>(value);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [agentResult, setAgentResult] = useState<string | null>(null);

  useEffect(() => {
    const fetchDrugs = async () => {
      setLoading(true);
      setError(null);
      try {
        const drugs = await getDrugs();
        setDrugs(drugs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch drugs');
      } finally {
        setLoading(false);
      }
    };
    fetchDrugs();
  }, []);

  // Keep parent in sync if controlled
  useEffect(() => {
    if (onChange) onChange(selected);
    // eslint-disable-next-line
  }, [selected]);

  // Notify parent with extracted data when agentResult changes
  useEffect(() => {
    if (agentResult && onExtractedData) {
      const extracted = extractDrugInteractions(agentResult);
      onExtractedData(extracted);
    }
  }, [agentResult, onExtractedData]);

  const handleAgentCall = async () => {
    setAgentLoading(true);
    setAgentError(null);
    setAgentResult(null);
    try {
      const joined = selected.join(", ");
      const session = await createMedicationAgent();
      const result = await callMedicationAgent(session, joined);
      setAgentResult(result);
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'Failed to call medication agent');
    } finally {
      setAgentLoading(false);
    }
  };

  if (loading) {
    return <Spin tip="Loading drugs..." size="large" />;
  }

  if (error) {
    return <div style={{ color: "red" }}>Error: {error}</div>;
  }

  return (
  <div>
    {!agentLoading && (
      <div>
        <h3>Active Medications</h3>
        <div style={{ display: 'flex', flexDirection: 'row' }}>
          <div style={{ width: '100%' }}>
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' , maxWidth: '500px'}}
              placeholder="Type to search drugs..."
              value={selected}
              onChange={setSelected}
              options={drugs.map(d => ({ value: d, label: d }))}
              showSearch
              optionFilterProp="label"
            />
          </div>
          <div>
            <Button
              type="primary"
              onClick={handleAgentCall}
              disabled={selected.length === 0 || agentLoading}
            >
              Analyze Medications
            </Button>
          </div>
        </div>
        {agentLoading && <Spin style={{ marginLeft: 12 }} />}
        {agentError && <div style={{ color: 'red', marginTop: 12 }}>{agentError}</div>}
        {agentResult && (
          <div style={{ marginTop: 24, marginLeft: '1em', textAlign: 'left', maxWidth: '690px', justifyContent: 'center', alignItems: 'center' }}>
            <h4>Agent Result:</h4>
            <pre className="markdownContent">{agentResult}</pre>
          </div>
        )}
      </div>
    )}
    {agentLoading && (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
        <Spin tip="Analyzing medications..." size="large" />
        <h3 style={{ marginLeft: '10px', color: '#006400' }}>Analyzing medications with AI.</h3>
        <h3 style={{ marginLeft: '10px', color: '#006400' }}>This may take a few seconds...</h3>
      </div>
    )}
  </div>

);
};

export default UploadDrugs; 