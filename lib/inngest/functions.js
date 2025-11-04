import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "../prisma";
import { inngest } from "./client";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-lite",
});

export const generateIndustryInsights = inngest.createFunction(
    { name: "Generate Industry Insights" },
    { cron: "0 0 * * 0" },
    async ({ step }) => {
        // Step 1: Fetch industries
        const industries = await step.run("Fetch industries", async () => {
            return await db.industryInsight.findMany({
                select: { industry: true },
            });
        });

        // Step 2: Gemini
        const allInsights = await step.run("Gemini", async () => {
            const results = [];
            
            for (const { industry } of industries) {
                const prompt = `
                Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
                {
                  "salaryRanges": [
                    { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
                  ],
                  "growthRate": number,
                  "demandLevel": "High" | "Medium" | "Low",
                  "topSkills": ["skill1", "skill2"],
                  "marketOutlook": "Positive" | "Neutral" | "Negative",
                  "keyTrends": ["trend1", "trend2"],
                  "recommendedSkills": ["skill1", "skill2"]
                }
                
                IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
                Include at least 5 common roles for salary ranges.
                Growth rate should be a percentage.
                Include at least 5 skills and trends.
                `;

                // Retry logic for handling API overload
                let result;
                let retryCount = 0;
                const maxRetries = 3;
                
                while (retryCount <= maxRetries) {
                    try {
                        result = await model.generateContent(prompt);
                        break; // Success, exit retry loop
                    } catch (error) {
                        if (error.message.includes('503') || error.message.includes('overloaded')) {
                            retryCount++;
                            if (retryCount > maxRetries) {
                                throw new Error(`Gemini API overloaded after ${maxRetries} retries for industry: ${industry}`);
                            }
                            // Exponential backoff: wait 2^retryCount seconds
                            const waitTime = Math.pow(2, retryCount) * 1000;
                            console.log(`Gemini API overloaded for ${industry}, retrying in ${waitTime}ms (attempt ${retryCount}/${maxRetries})`);
                            await new Promise(resolve => setTimeout(resolve, waitTime));
                        } else {
                            throw error; // Re-throw non-503 errors immediately
                        }
                    }
                }
                
                const fullResponse = result.response;
                
                // Extract the text content for processing
                const responseText = fullResponse.text();
                const cleanedText = responseText.replace(/```json|```/g, "").trim();
                const insights = JSON.parse(cleanedText);
                
                // Convert enum values to match Prisma schema
                if (insights.demandLevel) {
                    insights.demandLevel = insights.demandLevel.toUpperCase();
                }
                if (insights.marketOutlook) {
                    insights.marketOutlook = insights.marketOutlook.toUpperCase();
                }

                results.push({ 
                    industry, 
                    insights,
                    geminiResponse: {
                        candidates: fullResponse.candidates,
                        usageMetadata: fullResponse.usageMetadata
                    }
                });
            }
            
            return results;
        });

        // Step 3: Update tech-software-development insights
        await step.run("Update tech-software-development insights", async () => {
            for (const { industry, insights } of allInsights) {
                await db.industryInsight.update({
                    where: { industry },
                    data: {
                        ...insights,
                        lastUpdated: new Date(),
                        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                    },
                });
            }
        });

        return { 
            message: `Successfully processed ${industries.length} industries`,
            insights: allInsights.map(item => ({ 
                industry: item.industry, 
                processed: true,
                output: item.insights,
                geminiResponse: item.geminiResponse
            }))
        };
    }
);

