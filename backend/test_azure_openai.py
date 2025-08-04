#!/usr/bin/env python3

import os
import sys
sys.path.append('.')

from openai import AzureOpenAI
from app.config import settings

def test_azure_openai():
    print("Testing Azure OpenAI connection...")
    print(f"Endpoint: {settings.azure_openai_endpoint}")
    print(f"Deployment: {settings.azure_openai_deployment_name}")
    print(f"API Version: {settings.azure_openai_api_version}")
    print(f"Use Azure: {settings.use_azure_openai}")
    
    try:
        # Initialize Azure OpenAI client
        client = AzureOpenAI(
            api_key=settings.azure_openai_api_key,
            api_version=settings.azure_openai_api_version,
            azure_endpoint=settings.azure_openai_endpoint
        )
        
        # Test with a simple message
        response = client.chat.completions.create(
            model=settings.azure_openai_deployment_name,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello! Can you respond with 'Test successful!'?"}
            ],
            max_completion_tokens=50
        )
        
        print("✅ Success!")
        print(f"Response: {response.choices[0].message.content}")
        print(f"Tokens used: {response.usage.total_tokens}")
        
    except Exception as e:
        print("❌ Error:")
        print(f"Error type: {type(e)}")
        print(f"Error message: {str(e)}")

if __name__ == "__main__":
    test_azure_openai()
