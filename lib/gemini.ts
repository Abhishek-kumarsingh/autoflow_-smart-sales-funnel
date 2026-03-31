export const getCarRecommendation = async (userInput: string, budget: string, city: string, purpose: string) => {
  // Simulating network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Return realistic dummy car recommendations
  return [
    {
      "model": "Creta SX",
      "type": "SUV",
      "price": 1650000,
      "description": "Popular compact SUV with panoramic sunroof.",
      "image": "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&q=80&w=800"
    },
    {
      "model": "Harrier Dark Edition",
      "type": "SUV",
      "price": 2200000,
      "description": "Bold stance, premium interior, powerful engine.",
      "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800"
    },
    {
      "model": "Nexon EV",
      "type": "Electric SUV",
      "price": 1800000,
      "description": "India's favorite electric SUV with great range.",
      "image": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800"
    }
  ];
};

export const getLeadScore = async (userInteractions: string[]) => {
  // Simulating network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Determine dummy score based on simple logic
  const interactionText = userInteractions.join(" ").toLowerCase();
  let score = 50;
  let status = "Warm";

  if (interactionText.includes("budget: 20l") || interactionText.includes("budget: 15l")) {
    score = 90;
    status = "Hot";
  } else if (interactionText.includes("test drive") || interactionText.includes("emi")) {
    score = 80;
    status = "Hot";
  } else if (interactionText.includes("just looking") || interactionText.includes("cold")) {
    score = 30;
    status = "Cold";
  }

  return {
    score,
    status
  };
};
