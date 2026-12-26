# Test Data Agent

Creating test data by hand was slow and repetitive in my manual testing work. This agent creates booking test data with a local AI model, checks it and sends it to an API.

## How it works
1. A local AI model (Llama 3.2, run by Ollama) creates 3 bookings: valid, edge case and invalid
2. My code checks each booking against business rules
3. If a booking is wrong, the agent tells the AI why and asks again (up to 3 tries)
4. The bookings are sent to the restful-booker API and read back
5. The data is saved to test-data.json

## How to run
Install Node.js and Ollama, then:

```
ollama pull llama3.2:3b
npm install
npx tsx src/generateBooking.ts
```

## What I found
- The API accepts negative prices, empty first names and a checkout before check-in
- The AI sometimes labels a booking wrongly, so its output must be checked

## Known limitations
- The AI's "reason" text is not checked
- The API is public and its data gets cleared, so saved booking IDs stop working