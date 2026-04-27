import React, { useEffect, useState } from "react";
import { getRestrictions } from "./objects";
import { Select } from 'antd';

interface RestrictionsSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
}

const RestrictionsSelect: React.FC<RestrictionsSelectProps> = ({ value, onChange }) => {
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRestrictions = async () => {
      setLoading(true);
      setError(null);
      try {
        const restrictions = await getRestrictions();
        setRestrictions(restrictions);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch restrictions');
      } finally {
        setLoading(false);
      }
    };
    fetchRestrictions();
  }, []);

  if (loading) {
    return <div>Loading restrictions...</div>;
  }

  if (error) {
    return <div style={{ color: "red" }}>Error: {error}</div>;
  }

  return (
    <div>
      <h3>Dietary Restrictions</h3>
      <Select
        mode="multiple"
        allowClear
        style={{ width: '100%' }}
        placeholder="Type to search restrictions..."
        value={value}
        onChange={onChange}
        options={restrictions.map(r => ({ value: r, label: r }))}
        showSearch
        optionFilterProp="label"
      />
    </div>
  );
};

export default RestrictionsSelect;
