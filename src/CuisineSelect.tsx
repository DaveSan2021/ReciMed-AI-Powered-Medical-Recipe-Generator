import { type Osdk } from "@osdk/client";
import { RecipeCuisine } from "@recipe-generator-new/sdk";
import css from "./Home.module.css";

export type CuisineSelectProps = {
  cuisines: Osdk.Instance<RecipeCuisine>[];
  selectedCuisine: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
};

function CuisineSelect({ cuisines, selectedCuisine, onChange }: CuisineSelectProps) {
  return (
    <div className={css.dropdownContainer}>
      <label htmlFor="cuisine-select" className={css.dropdownLabel}>
        Select a Cuisine:
      </label>
      <select
        id="cuisine-select"
        value={selectedCuisine}
        onChange={onChange}
        className={css.dropdown}
      >
        <option value="" disabled hidden={!!selectedCuisine}>
          Select a cuisine...
        </option>
        {cuisines.map((cuisine) => (
          <option key={cuisine.$primaryKey} value={cuisine.$primaryKey}>
            {cuisine.cuisineType || 'Unknown Cuisine'}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CuisineSelect; 