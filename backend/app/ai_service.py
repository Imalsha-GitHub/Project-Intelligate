import openai
from typing import List, Dict, Any
from fastapi import HTTPException
from .config import settings
from .database import ChatMessage, UsageLog, KnowledgeBase
from sqlalchemy.orm import Session
import json

import openai
from typing import List, Dict, Any
from fastapi import HTTPException
from .config import settings
from .database import ChatMessage, UsageLog, KnowledgeBase
from sqlalchemy.orm import Session
import json

class AIService:
    def __init__(self):
        if settings.use_azure_openai:
            # Initialize Azure OpenAI client
            self.client = openai.AzureOpenAI(
                api_key=settings.azure_openai_api_key,
                api_version=settings.azure_openai_api_version,
                azure_endpoint=settings.azure_openai_endpoint
            )
            self.model_name = settings.azure_openai_deployment_name
        else:
            # Initialize regular OpenAI client
            self.client = openai.OpenAI(api_key=settings.openai_api_key)
            self.model_name = "gpt-4o"
        
    async def generate_chat_response(
        self, 
        messages: List[Dict[str, str]], 
        user_id: int,
        db: Session,
        knowledge_context: str = None
    ) -> Dict[str, Any]:
        """Generate AI response using OpenAI GPT-4o."""
        
        try:
            # Prepare messages for OpenAI
            openai_messages = []
            
            # Add system message with knowledge context if available
            if knowledge_context:
                system_message = f"""You are Intelligate, an AI assistant . 
                You have access to the following company knowledge base information:
                
                {knowledge_context}
                
                Please provide helpful, accurate responses based on both your general knowledge and the company-specific information provided above."""
                openai_messages.append({"role": "system", "content": system_message})
            else:
                openai_messages.append({
                    "role": "system", 
                    "content": "You are Intelligate, an AI assistant . Provide helpful, professional responses to assist employees with their work."
                })
            
            # Add conversation history
            openai_messages.extend(messages)
            
            print(f"Using Azure OpenAI: {settings.use_azure_openai}")
            print(f"Model: {self.model_name}")
            print(f"Endpoint: {settings.azure_openai_endpoint if settings.use_azure_openai else 'OpenAI API'}")
            
            # Make API call to OpenAI/Azure OpenAI
            if settings.use_azure_openai:
                # Azure OpenAI with newer API version uses max_completion_tokens
                # o4-mini model doesn't support custom temperature
                response = self.client.chat.completions.create(
                    model=self.model_name,
                    messages=openai_messages,
                    max_completion_tokens=2000
                )
            else:
                # Regular OpenAI uses max_tokens
                response = self.client.chat.completions.create(
                    model=self.model_name,
                    messages=openai_messages,
                    max_tokens=2000,
                    temperature=0.7
                )
            
            # Extract response content and usage
            ai_response = response.choices[0].message.content
            tokens_used = response.usage.total_tokens
            
            # Log usage
            usage_log = UsageLog(
                user_id=user_id,
                endpoint="chat_completion",
                tokens_used=tokens_used,
                cost=self._calculate_cost(tokens_used)
            )
            db.add(usage_log)
            db.commit()
            
            return {
                "response": ai_response,
                "tokens_used": tokens_used,
                "model": self.model_name
            }
            
        except openai.AuthenticationError as e:
            print(f"Authentication Error: {str(e)}")
            raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")
        except openai.RateLimitError as e:
            print(f"Rate Limit Error: {str(e)}")
            raise HTTPException(status_code=429, detail="Rate limit exceeded. Please try again later.")
        except openai.BadRequestError as e:
            print(f"Bad Request Error: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Invalid request: {str(e)}")
        except Exception as e:
            print(f"Unexpected Error: {str(e)}")
            print(f"Error type: {type(e)}")
            raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")
    
    def _calculate_cost(self, tokens: int) -> str:
        """Calculate approximate cost based on token usage."""
        # GPT-4o pricing (approximate)
        cost_per_1k_tokens = 0.03  # This would need to be updated with actual pricing
        cost = (tokens / 1000) * cost_per_1k_tokens
        return f"{cost:.4f}"
    
    def get_knowledge_context(self, db: Session, query: str = None) -> str:
        """Retrieve relevant knowledge base content."""
        knowledge_entries = db.query(KnowledgeBase).filter(
            KnowledgeBase.is_active == True
        ).all()
        
        if not knowledge_entries:
            return ""
        
        # For MVP, return all available knowledge
        # In future versions, implement semantic search
        context = "\n\n".join([
            f"Document: {entry.filename}\nContent: {entry.content[:1000]}..."
            for entry in knowledge_entries[:5]  # Limit to first 5 documents
        ])
        
        return context

# Default prompt templates
DEFAULT_PROMPT_TEMPLATES = [
    {
        "title": "Document Summarization",
        "description": "Summarize documents for non-technical stakeholders",
        "prompt_text": "Please summarize the following document in clear, simple language that a non-technical stakeholder would understand. Focus on key points, decisions, and action items:",
        "category": "general",
        "roles": "all"
    },
    {
        "title": "Blog Outline Generator",
        "description": "Generate blog outlines for product launches",
        "prompt_text": "Create a comprehensive blog outline for the following product launch. Include engaging headlines, key talking points, and a structure that will resonate with our target audience:",
        "category": "marketing",
        "roles": "marketing,content"
    },
    {
        "title": "GDPR Compliance Explanation",
        "description": "Explain GDPR compliance in simple terms",
        "prompt_text": "Explain GDPR compliance requirements in simple, actionable terms for client onboarding. Focus on practical steps and key considerations:",
        "category": "legal",
        "roles": "legal,sales,account"
    },
    {
        "title": "Customer Response Generator",
        "description": "Write professional responses to customer queries",
        "prompt_text": "Write a professional, empathetic response to the following customer query about delays. Acknowledge their concern, provide clear information, and maintain a positive relationship:",
        "category": "customer_service",
        "roles": "support,account,sales"
    },
    {
        "title": "LinkedIn Headlines",
        "description": "Generate LinkedIn post headlines",
        "prompt_text": "Generate 3 engaging LinkedIn post headline options based on the following event or announcement. Make them professional, attention-grabbing, and suitable for B2B audience:",
        "category": "social_media",
        "roles": "marketing,social"
    },
    {
        "title": "Technical Documentation",
        "description": "Create clear technical documentation",
        "prompt_text": "Create clear, comprehensive technical documentation for the following feature or process. Include step-by-step instructions, prerequisites, and troubleshooting tips:",
        "category": "technical",
        "roles": "technical,dev,qa"
    },
    {
        "title": "Meeting Summary",
        "description": "Summarize meeting notes into actionable items",
        "prompt_text": "Convert the following meeting notes into a clear summary with action items, decisions made, and next steps. Format it professionally for distribution to stakeholders:",
        "category": "general",
        "roles": "all"
    },
    {
        "title": "Email Improvement",
        "description": "Improve email tone and clarity",
        "prompt_text": "Improve the following email for better tone, clarity, and professionalism. Maintain the original intent while making it more effective:",
        "category": "communication",
        "roles": "all"
    }
]

ai_service = AIService()
