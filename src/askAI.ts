import ollama from 'ollama';

async function main() {
  const response = await ollama.chat({
    model: 'llama3.2:3b',
    messages: [
      {
        role: 'user',
        content: 'Create one new hotel booking as JSON with only these fields: firstname, lastname, totalprice, depositpaid, checkin, checkout',
      },
    ],
  });

  console.log(response.message.content);
}

main();