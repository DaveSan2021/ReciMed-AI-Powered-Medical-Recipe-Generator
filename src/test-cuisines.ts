import { getRecipeCuisines } from "./objects";

async function testRecipeCuisines() {
    console.log("Testing getRecipeCuisines function...");
    
    try {
        const cuisines = await getRecipeCuisines();
        console.log("✅ Successfully fetched cuisines:");
        console.log("Type:", typeof cuisines);
        console.log("Is Array:", Array.isArray(cuisines));
        console.log("Length:", Array.isArray(cuisines) ? cuisines.length : 1);
        console.log("Data:", JSON.stringify(cuisines, null, 2));
    } catch (error) {
        console.error("❌ Error fetching cuisines:", error);
    }
}

// Run the test
testRecipeCuisines(); 