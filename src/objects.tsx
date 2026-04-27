import { __EXPERIMENTAL__NOT_SUPPORTED_YET__createMediaReference } from "@osdk/api/unstable";
import { ContentChunk, 
    RecipeCuisine, 
    IngredientsObject, 
    createIngredientsObject, 
    Restriction, 
    Drug } from "@recipe-generator-new/sdk";
    
// Edit this import if your client location differs
import client from "./client";
import { isOk, type Osdk, type PageResult, type Result } from "@osdk/client";
import type { MediaReference } from "@osdk/api";


const fetchContentChunks = async () => {
    const firstPage: Result<PageResult<Osdk.Instance<ContentChunk>>>
        = await client(ContentChunk).fetchPageWithErrors({ $pageSize: 30 });
    if (!isOk(firstPage)) {
        console.error("Failed to fetch content chunks:", firstPage.error);
        return null;
    }

    if (isOk(firstPage)) {
        const secondPage: Result<PageResult<Osdk.Instance<ContentChunk, never, "content">>>
        // You can also down select properties to only get the properties you need from the object
        = await client(ContentChunk).fetchPageWithErrors({ $select: ["content"], $pageSize: 30, $nextPageToken: firstPage.value.nextPageToken });

        const objects = isOk(secondPage) ? [...firstPage.value.data, ...secondPage.value.data] : firstPage.value.data;
        console.log(objects);
        return objects;
    }
    
    return null;
};

const getRecipeCuisines = async () => {
    console.log("🔍 Starting fetchRecipeCuisines...");
    
    const objects: Osdk.Instance<RecipeCuisine>[] = [];
    let itemCount = 0;

    try {
        console.log("📥 Beginning iteration over RecipeCuisine objects...");
        
        for await(const obj of client(RecipeCuisine).asyncIter()) {
            itemCount++;
            console.log(`📄 Fetched item ${itemCount}:`, obj);

            if (obj.cuisineType?.split(' ').length <= 2) {
                objects.push(obj);
            }
            
            // Log every 5 items to avoid spam
            if (itemCount % 5 === 0) {
                console.log(`📊 Progress: ${itemCount} items fetched so far`);
            }
        }
        
        console.log("✅ Iteration complete!");
        console.log(`📈 Total items fetched: ${objects.length}`);
        console.log("🔍 Final objects array:", objects);
        
        if (objects.length > 0) {
            const firstObject = objects[0];
            console.log("🥇 First object details:", firstObject);
            console.log("🔑 First object keys:", Object.keys(firstObject));
        } else {
            console.log("⚠️ No objects found in the result");
        }
        
        return objects;
        
    } catch (error) {
        console.error("❌ Error during fetchRecipeCuisines:", error);
        console.log("📊 Items fetched before error:", itemCount);
        console.log("🔍 Objects array at time of error:", objects);
        throw error;
    }
};

const getRestrictions = async () => {
    console.log("🔍 Starting getRestrictions...");
    
    const objects: string[] = [];
    let itemCount = 0;

    try {
        console.log("📥 Beginning iteration over Restriction objects...");
        
        for await(const obj of client(Restriction).asyncIter()) {
            itemCount++;
            objects.push(obj.allergens);
            // Log every 5 items to avoid spa
        }
        
        console.log("✅ Iteration complete!");
        console.log(`📈 Total items fetched: ${objects.length}`);
        console.log("🔍 Final objects array:", objects);
        
        if (objects.length > 0) {
            const firstObject = objects[0];
            console.log("🥇 First object details:", firstObject);
            console.log("🔑 First object keys:", Object.keys(firstObject));
        } else {
            console.log("⚠️ No objects found in the result");
        }
        
        return objects;
        
    } catch (error) {
        console.error("❌ Error during fetchRecipeCuisines:", error);
        console.log("📊 Items fetched before error:", itemCount);
        console.log("🔍 Objects array at time of error:", objects);
        throw error;
    }
};

const getDrugs = async () => {
    console.log("🔍 Starting getDrugs...");
    
    const objects: string[] = [];
    let itemCount = 0;

    try {
        console.log("📥 Beginning iteration over Restriction objects...");
        
        for await(const obj of client(Drug).asyncIter()) {
            itemCount++;
            objects.push(obj.drugName);
            // Log every 5 items to avoid spa
        }
        
        console.log("✅ Iteration complete!");
        console.log(`📈 Total items fetched: ${objects.length}`);
        console.log("🔍 Final objects array:", objects);
        
        if (objects.length > 0) {
            const firstObject = objects[0];
            console.log("🥇 First object details:", firstObject);
            console.log("🔑 First object keys:", Object.keys(firstObject));
        } else {
            console.log("⚠️ No objects found in the result");
        }
        
        return objects;
        
    } catch (error) {
        console.error("❌ Error during fetchRecipeCuisines:", error);
        console.log("📊 Items fetched before error:", itemCount);
        console.log("🔍 Objects array at time of error:", objects);
        throw error;
    }
};

const getIngredients = async () => {
    const objects: Osdk.Instance<IngredientsObject>[]= [];
    for await(const obj of client(IngredientsObject).asyncIter()) {
        objects.push(obj);
    }
    return objects;
}

const getIngredientsObject = async (primaryKey: string) => {
    const response: Result<Osdk.Instance<IngredientsObject>> = await client(IngredientsObject).fetchOneWithErrors(primaryKey);
    return response;
}


// returns the primary key of the created object
const uploadMedia = async (file: File) => {
    try {
    // Validate that it's an image file
    if (!file.type.startsWith('image/')) {
        throw new Error('Please select an image file');
    }

    console.log('Uploading image:', file.name, 'Size:', file.size);
    
    // Upload to Palantir (file is already a blob!)
    const result = await client(
      __EXPERIMENTAL__NOT_SUPPORTED_YET__createMediaReference,
    ).createMediaReference({
        data: file, // File objects are blobs
        fileName: file.name,
        objectType: IngredientsObject,
        propertyType: "mediaReference"
    });

   
    console.log('✅ Upload successful:', result.reference.mediaSetViewItem.mediaItemRid);

    const mediaReference: MediaReference = {
        reference: {
            type: "mediaSetViewItem",
            mediaSetViewItem: {
                mediaItemRid: result.reference.mediaSetViewItem.mediaItemRid,
                mediaSetRid: result.reference.mediaSetViewItem.mediaSetRid,
                mediaSetViewRid: result.reference.mediaSetViewItem.mediaSetViewRid,
            }
        },
        mimeType: file.type
    };

    
    const createResult = await client(createIngredientsObject).applyAction(
        {
        "media_reference": mediaReference
        },
        {
        $returnEdits: true,
        }
    );

    console.log("🎯 createResult:", createResult);

    const objects: Osdk.Instance<IngredientsObject>[]= [];
    for await(const obj of client(IngredientsObject).asyncIter()) {
        objects.push(obj);
    }
    console.log("🎯 objects:", objects);
    console.log("🎯 createIngredientsObjectResult:", createResult.addedObjects);

    if (createResult.type === "edits") {
        // for new objects and updated objects edits will contain the primary key of the object
        const updatedObject = createResult.editedObjectTypes[0];
        console.log("Updated object", updatedObject);
    }
    
    console.log("Verify the object was created")
    const primary_key = createResult.addedObjects[0].primaryKey;
    const response: Result<Osdk.Instance<IngredientsObject>> = await client(IngredientsObject).fetchOneWithErrors(primary_key);
    console.log("🎯 response:", response);
    console.log("🎯 response.value:", response.value);
    console.log("🎯 response.error:", response.error);
     

    return primary_key;
    
    } catch (error) {
        console.error('❌ Upload failed:', error);
        if (error instanceof Error) {
            console.error('Error type:', error.name);
        } else {
            console.error('Error type:', typeof error);
        }
        throw error;
    }
}


export default fetchContentChunks;
export { getRecipeCuisines, uploadMedia, getRestrictions, getDrugs, getIngredients, getIngredientsObject};