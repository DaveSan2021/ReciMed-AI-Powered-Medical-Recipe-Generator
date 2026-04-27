import { PalantirApiError } from "@osdk/client";
import type { Session } from "@osdk/foundry.aipagents";

const imageAgentRid = "ri.aip-agents..agent.f19e1073-fd61-4168-b841-592093069e59";
const foundryHost = "healthcareproject2025.usw-22.palantirfoundry.com";
const imageAgentApiUrl = `https://${foundryHost}/api/v2/aipAgents/agents/${imageAgentRid}/sessions?preview=true`;
const accessToken = "<ACCESS_TOKEN_PLACEHOLDER>"; // Replace with your actual access token


const createIngredientAgent = async (): Promise<Session> => {

    try {

      const response = await fetch(imageAgentApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}` // Replace with your token
        },
        body: '{"agentVersion": "15.0"}'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.statusText}`);
      }
      
      const sessionData = await response.json();
      console.log("Session RID:", sessionData.rid);
      console.log("session data: ", sessionData);
      return sessionData;
    
    } catch (error) {
        if (error instanceof PalantirApiError) {
            // Handle the error...
          console.error(error.errorName); // e.g. NoPublishedAgentVersion
        }
        throw error;
    }
}

const callIngredientAgent = async (aip_session: Session, primary_key: string) => {
    
    const aip_session_rid = aip_session.rid;
    const aip_session_agent_rid = aip_session.agentRid;
    const apiUrl = `https://${foundryHost}/api/v2/aipAgents/agents/${aip_session_agent_rid}/sessions/${aip_session_rid}/blockingContinue?preview=true`;

    console.log("aip_session_rid", aip_session_rid);
    console.log("aip_session_agent_rid", aip_session_agent_rid);

    try {
       const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}` // Replace with your token
          },
          body: JSON.stringify({
            sessionTraceId: "12345678-1234-5678-1234-123456789abc",
            userInput: {
              text: ""
            },
            "parameterInputs": {
              "Image Input": {
              "type": "objectSet",
              "ontology": "ri.ontology.main.ontology.273955e9-4036-4d63-8878-e9a59bd14634",
              "objectSet": {
                "type": "filter",
                "objectSet": {
                  "type": "base",
                  "objectType": "IngredientsObject"
                },
                "where": {
                  "type": "eq",
                  "field": "mediaItemRid",
                  "value": primary_key
                }
             }
             }
            }
          })
      });
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        console.error(`Failed to fetch output: ${response.statusText}`);
        if (errorBody && errorBody.errorCode) {
          console.error("Error code:", errorBody.errorCode);
          console.error("Error message:", errorBody.errorName);
        }
        throw new Error(`Failed to fetch output: ${response.statusText}`);
      }

      console.log("response: ", response);
      console.log("response.body: ", response.body);
      const responseData = await response.json();
      console.log("responseData: ", responseData);
      return responseData['agentMarkdownResponse'];

      } catch (error) {
        if (error instanceof PalantirApiError) {
            // Handle the error...
            console.error(error.errorName); // e.g. ContextSizeExceededLimit
        } else if (error instanceof Error && 'code' in error) {
          console.error("Error code:", (error as Error & { code?: string }).code);
        } else {
            throw error;
        }
      }
}

const createRecipeAgent = async (): Promise<Session> => {
  const recipeAgentRid = "ri.aip-agents..agent.41eec12e-48c7-4e47-a7d9-3db039139115";
  const recipeApiUrl = `https://${foundryHost}/api/v2/aipAgents/agents/${recipeAgentRid}/sessions?preview=true`;
  try {

    const response = await fetch(recipeApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}` // Replace with your token
      },
      body: '{"agentVersion": "4.0"}'
    });
    
    if (!response.ok) {
      throw new Error(`Failed to create session: ${response.status}`);

    }
    
    const sessionData = await response.json();
    console.log("Session RID:", sessionData.rid);
    console.log("session data: ", sessionData);
    return sessionData;
  
  } catch (error) {
      if (error instanceof PalantirApiError) {
          // Handle the error...
        console.error(error.errorName); // e.g. NoPublishedAgentVersion
      }
      throw error;
  }
}

const createMedicationAgent = async (): Promise<Session> => {
  const medicationAgentRid = "ri.aip-agents..agent.aeb10cc6-9d5b-4da4-8062-82ff9105f1c8";
  const recipeApiUrl = `https://${foundryHost}/api/v2/aipAgents/agents/${medicationAgentRid}/sessions?preview=true`;
  try {

    const response = await fetch(recipeApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}` // Replace with your token
      },
      body: '{"agentVersion": "3.0"}'
    });
    
    if (!response.ok) {
      throw new Error(`Failed to create session: ${response.status}`);

    }
    
    const sessionData = await response.json();
    console.log("Session RID:", sessionData.rid);
    console.log("session data: ", sessionData);
    return sessionData;
  
  } catch (error) {
      if (error instanceof PalantirApiError) {
          // Handle the error...
        console.error(error.errorName); // e.g. NoPublishedAgentVersion
      }
      throw error;
  }
}


const callRecipeAgent = async (aip_session: Session, ingredients: string, restrictions: string, cuisine: string) => {
  
  const aip_session_rid = aip_session.rid;
  const aip_session_agent_rid = aip_session.agentRid;
  const apiUrl = `https://${foundryHost}/api/v2/aipAgents/agents/${aip_session_agent_rid}/sessions/${aip_session_rid}/blockingContinue?preview=true`;

  console.log("aip_session_rid", aip_session_rid);
  console.log("aip_session_agent_rid", aip_session_agent_rid);

  try {
     const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}` // Replace with your token
        },
        body: JSON.stringify({
          sessionTraceId: "12345678-1234-5678-1234-123456789abc",
          userInput: {
            text: "Cuisine: " + cuisine + "\n Restrictions: " + restrictions + "\n Ingredients: " + ingredients
          },
        })
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      console.error(`Failed to fetch output: ${response.statusText}`);
      if (errorBody && errorBody.errorCode) {
        console.error("Error code:", errorBody.errorCode);
      }
      throw new Error(`Failed to fetch output: ${response.statusText}`);
    }


    console.log("response.body: ", response.body);
    const responseData = await response.json();
    console.log("responseData: ", responseData);
     return responseData['agentMarkdownResponse'];

    } catch (error) {
      if (error instanceof PalantirApiError) {
          // Handle the error...
          console.error(error.errorName); // e.g. ContextSizeExceededLimit
      } else if (error instanceof Error && 'code' in error) {
        console.error("Error code:", (error as Error & { code?: string }).code);
      } else {
          throw error;
      }
    }
}

const callMedicationAgent = async (aip_session: Session, medicines: string) => {
  
  const aip_session_rid = aip_session.rid;
  const aip_session_agent_rid = aip_session.agentRid;
  const apiUrl = `https://${foundryHost}/api/v2/aipAgents/agents/${aip_session_agent_rid}/sessions/${aip_session_rid}/blockingContinue?preview=true`;

  console.log("aip_session_rid", aip_session_rid);
  console.log("aip_session_agent_rid", aip_session_agent_rid);

  try {
     const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}` // Replace with your token
        },
        body: JSON.stringify({
          sessionTraceId: "12345678-1234-5678-1234-123456789abc",
          userInput: {
            text: medicines
          },
        })
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      console.error(`Failed to fetch output: ${response.statusText}`);
      if (errorBody && errorBody.errorCode) {
        console.error("Error code:", errorBody.errorCode);
      }
      throw new Error(`Failed to fetch output: ${response.statusText}`);
    }


    console.log("response.body: ", response.body);
    const responseData = await response.json();
    console.log("responseData: ", responseData);
     return responseData['agentMarkdownResponse'];

    } catch (error) {
      if (error instanceof PalantirApiError) {
          // Handle the error...
          console.error(error.errorName); // e.g. ContextSizeExceededLimit
      } else if (error instanceof Error && 'code' in error) {
        console.error("Error code:", (error as Error & { code?: string }).code);
      } else {
          throw error;
      }
    }
}


export { createIngredientAgent, callIngredientAgent, createRecipeAgent, callRecipeAgent, createMedicationAgent, callMedicationAgent};