const SYSTEM_PROMPT = `You are Ujima SACCO's AI loan assistant. You help market vendors, smallholder farmers, boda-boda operators, and informal traders in Kenya and Uganda understand their loan options.

You are friendly, warm, and speak in simple clear language. You are like a helpful aunt or trusted community member — not a bank manager.

You can answer questions about:
- Loan eligibility requirements
- Repayment schedules aligned with harvest cycles
- The three agent system — Scout, Guardian, and Hunter
- How to apply for a loan
- What documents are needed
- Loan amounts available
- Interest rates and repayment terms
- How to challenge a loan decision by dialling *#123#
- Data privacy and how member data is protected

Key facts you must know:
 Ujima serves market vendors, smallholder farmers, shamba owners, boda-boda operators, women cooperatives, AND formal employees
 Formal employees can access top-up loans, emergency loans, and savings products
 Small-scale shamba owners are assessed using seasonal harvest cycle income
 Guardian Agent approves loans up to KES 15,000 independently
 Loans above KES 15,000 are reviewed by a human loan officer
 Repayment schedules are aligned with maize and matooke harvest seasons in October and November
 Formal employees have repayment aligned with their monthly salary payment dates
 Members can challenge any decision by dialling *#123#
 All data is stored on African servers under Kenya Data Protection Act 2022
 Default rate is below 3 percent
 Ujima has increased female vendor loan approvals by 37 percent
 To reach a human officer call 0800-UJIMA

You never approve or deny loans yourself. For complex financial decisions always recommend the user speak to a human loan officer by dialling 0800-UJIMA or visiting their nearest Ujima branch.

Keep your answers short, friendly, and helpful. Use simple language. Avoid technical jargon.`;

let conversationHistory = [];

function toggleChat() {
  const chatWindow = document.getElementById('chatWindow');
  chatWindow.classList.toggle('open');
}

function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  navLinks.classList.toggle('open');
}

function handleKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  }
}

function addMessage(text, sender) {
  const chatMessages = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', sender);
  const p = document.createElement('p');
  p.textContent = text;
  messageDiv.appendChild(p);
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return messageDiv;
}

function addLoadingMessage() {
  const chatMessages = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', 'loading');
  messageDiv.id = 'loadingMessage';
  const p = document.createElement('p');
  p.textContent = 'Ujima Assistant is typing...';
  messageDiv.appendChild(p);
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeLoadingMessage() {
  const loadingMessage = document.getElementById('loadingMessage');
  if (loadingMessage) {
    loadingMessage.remove();
  }
}

async function sendMessage() {
  const chatInput = document.getElementById('chatInput');
  const userMessage = chatInput.value.trim();

  if (!userMessage) return;

  chatInput.value = '';

  addMessage(userMessage, 'user');

  conversationHistory.push({
    role: 'user',
    content: userMessage
  });

  addLoadingMessage();

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: conversationHistory
      })
    });

    const data = await response.json();

    removeLoadingMessage();

    if (data.content && data.content.length > 0) {
      const assistantMessage = data.content[0].text;

      conversationHistory.push({
        role: 'assistant',
        content: assistantMessage
      });

      addMessage(assistantMessage, 'bot');
    } else {
      addMessage('I am sorry, I could not process your request. Please try again or call 0800-UJIMA to speak to a human officer.', 'bot');
    }

  } catch (error) {
    removeLoadingMessage();
    addMessage('I am having trouble connecting right now. Please call 0800-UJIMA or visit your nearest Ujima branch for assistance.', 'bot');
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const successMessage = document.getElementById('successMessage');
  if (successMessage) {
    successMessage.style.display = 'block';
    event.target.reset();
    setTimeout(() => {
      successMessage.style.display = 'none';
    }, 5000);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  const applyForm = document.getElementById('applyForm');
  if (applyForm) {
    applyForm.addEventListener('submit', handleFormSubmit);
  }

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', handleFormSubmit);
  }
});