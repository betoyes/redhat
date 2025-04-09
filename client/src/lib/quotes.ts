import axios from 'axios';

// Collection of quotes about AI, innovation, and technology
const aiQuotes = [
  {
    quote: "Artificial intelligence is the new electricity.",
    author: "Andrew Ng"
  },
  {
    quote: "The development of full artificial intelligence could spell the end of the human race.",
    author: "Stephen Hawking"
  },
  {
    quote: "AI is likely to be either the best or worst thing to happen to humanity.",
    author: "Stephen Hawking"
  },
  {
    quote: "AI doesn't have to be evil to destroy humanity. If it's programmed to optimize something that seems harmless to us, it could do things we'd find horrifying.",
    author: "Eliezer Yudkowsky"
  },
  {
    quote: "The future is here, it's just not evenly distributed.",
    author: "William Gibson"
  },
  {
    quote: "By far, the greatest danger of Artificial Intelligence is that people conclude too early that they understand it.",
    author: "Eliezer Yudkowsky"
  },
  {
    quote: "Artificial intelligence will reach human levels by around 2029. Follow that out further to, say, 2045, and we will have multiplied the intelligence of our human-machine civilization a billion-fold.",
    author: "Ray Kurzweil"
  },
  {
    quote: "The coming era of Artificial Intelligence will not be the era of war, but be the era of deep compassion, non-violence, and love.",
    author: "Amit Ray"
  },
  {
    quote: "The future of AI innovation lies in how we reimagine our industries and organizations, not just in automation.",
    author: "Satya Nadella"
  },
  {
    quote: "AI is the new electricity. Just as electricity transformed almost everything 100 years ago, today I actually have a hard time thinking of an industry that I don't think AI will transform in the next several years.",
    author: "Andrew Ng"
  },
  {
    quote: "Some people call this artificial intelligence, but the reality is this technology will enhance us. So instead of artificial intelligence, I think we'll augment our intelligence.",
    author: "Ginni Rometty"
  },
  {
    quote: "Automation is going to cause unemployment, and we need to prepare for it.",
    author: "Mark Cuban"
  },
  {
    quote: "The key to artificial intelligence has always been the representation.",
    author: "Jeff Hawkins"
  },
  {
    quote: "Every aspect of learning or any other feature of intelligence can be so precisely described that a machine can be made to simulate it.",
    author: "John McCarthy"
  },
  {
    quote: "The more technology we introduce into society, the more people will aggregate, will want to be with other people: movies, rock concerts, shopping.",
    author: "John Naisbitt"
  },
  {
    quote: "The real question is, when will we draft an artificial intelligence bill of rights? What will that consist of? And who will get to decide that?",
    author: "Gray Scott"
  },
  {
    quote: "Machine intelligence is the last invention that humanity will ever need to make.",
    author: "Nick Bostrom"
  },
  {
    quote: "I visualize a time when we will be to robots what dogs are to humans, and I'm rooting for the machines.",
    author: "Claude Shannon"
  },
  {
    quote: "The question of whether a computer can think is no more interesting than the question of whether a submarine can swim.",
    author: "Edsger W. Dijkstra"
  },
  {
    quote: "It seems probable that once the machine thinking method had started, it would not take long to outstrip our feeble powers… They would be able to converse with each other to sharpen their wits. At some stage therefore, we should have to expect the machines to take control.",
    author: "Alan Turing"
  }
];

// Function to get a random quote from the local collection
export function getRandomQuote(): { quote: string; author: string } {
  const randomIndex = Math.floor(Math.random() * aiQuotes.length);
  return aiQuotes[randomIndex];
}

// Attempt to fetch a quote from an external API, with fallback to local quotes
export async function fetchQuote(): Promise<{ quote: string; author: string }> {
  try {
    // First try to fetch from quotable.io API
    const response = await axios.get('https://api.quotable.io/random?tags=technology,future');
    
    if (response.data && response.data.content) {
      return {
        quote: response.data.content,
        author: response.data.author
      };
    }
    
    throw new Error('Invalid response from quotes API');
  } catch (error) {
    // Fallback to local quotes if API call fails
    console.log('Falling back to local quotes:', error);
    return getRandomQuote();
  }
}