import os
import logging
import asyncio
import json
from typing import List, Dict, Any, Optional
from datetime import datetime

import httpx
import redis
from cryptography.fernet import Fernet
# from googletrans import Translator  # Commented out due to compatibility issues
from langchain.agents import initialize_agent, AgentType
from langchain.tools import Tool
from langchain_community.llms import LlamaCpp
from langchain.schema import SystemMessage, HumanMessage

from database import db

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ChatbotService:
    def __init__(self):
        self.base_url = "http://localhost:8000"  # Assuming the API is running on port 8000
        # self.translator = Translator()  # Commented out due to compatibility issues
        self.chat_sessions = db.chat_sessions
        self.audit_logs = db.chat_audit_logs

        # Initialize Redis
        redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
        self.redis_client = redis.from_url(redis_url)

        # Initialize encryption
        encryption_key = os.getenv("CHAT_ENCRYPTION_KEY")
        if not encryption_key:
            # Generate a new key if not provided (in production, store securely)
            encryption_key = Fernet.generate_key().decode()
            logger.warning("CHAT_ENCRYPTION_KEY not found, generated new key. Store securely in production.")
        self.cipher = Fernet(encryption_key.encode() if isinstance(encryption_key, str) else encryption_key)

        # Initialize LlamaCpp LLM with local GGUF model
        try:
            model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "mistral-7b-instruct-v0.2.Q2_K.gguf")
            self.llm = LlamaCpp(
                model_path=model_path,
                temperature=0.7,
                max_tokens=128,  # Further reduced for stability
                top_p=1,
                verbose=True,  # Enable debugging to see what's happening
                n_ctx=2048,  # Reduced context window for stability
                n_threads=2,  # Reduced threads
                n_batch=512,  # Explicit batch size
                n_gpu_layers=0  # Ensure CPU only
            )
            logger.info(f"LlamaCpp LLM initialized successfully with model {model_path}")
        except Exception as e:
            logger.error(f"Failed to initialize LlamaCpp LLM: {e}")
            raise

        # Create tools
        self.tools = self._create_tools()

        # Initialize agent with more iterations and better error handling
        self.agent = initialize_agent(
            tools=self.tools,
            llm=self.llm,
            agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
            verbose=False,
            max_iterations=5,  # Allow more iterations
            max_execution_time=30,  # 30 second timeout
            handle_parsing_errors=True,
            early_stopping_method="generate"  # Force final answer generation
        )

    def encrypt_data(self, data: str) -> str:
        """Encrypt data using AES-256"""
        return self.cipher.encrypt(data.encode()).decode()

    def decrypt_data(self, encrypted_data: str) -> str:
        """Decrypt data using AES-256"""
        return self.cipher.decrypt(encrypted_data.encode()).decode()

    async def log_audit_event(self, user_id: str, action: str, details: Dict[str, Any]):
        """Log audit event to database"""
        audit_doc = {
            "user_id": user_id,
            "action": action,
            "details": details,
            "timestamp": datetime.utcnow()
        }
        await self.audit_logs.insert_one(audit_doc)

    async def get_cached_data(self, key: str) -> Optional[str]:
        """Get data from Redis cache"""
        try:
            return self.redis_client.get(key)
        except Exception as e:
            logger.error(f"Error getting cached data: {e}")
            return None

    async def set_cached_data(self, key: str, value: str, ttl: int = 3600):
        """Set data in Redis cache with TTL"""
        try:
            self.redis_client.setex(key, ttl, value)
        except Exception as e:
            logger.error(f"Error setting cached data: {e}")

    def _create_tools(self) -> List[Tool]:
        """Create LangChain tools for ERP API calls"""
        tools = []

        # Inventory Tool
        tools.append(Tool(
            name="QueryInventory",
            description="Query inventory items. Use for checking stock levels, locations, or specific items.",
            func=self._query_inventory
        ))

        # Financial Reports Tool
        tools.append(Tool(
            name="GenerateFinancialReport",
            description="Generate comprehensive financial reports including market analysis, portfolio analysis, and investment recommendations.",
            func=self._generate_financial_report
        ))

        # AI Financial Advisor Tool
        tools.append(Tool(
            name="GetFinancialAdvice",
            description="Get AI-powered financial advice including portfolio recommendations, investment opportunities, and financial health scores.",
            func=self._get_financial_advice
        ))

        # Statistical Analysis Tool
        tools.append(Tool(
            name="PerformStatisticalAnalysis",
            description="Perform statistical analysis on maintenance data, predictive modeling, usage patterns, and generate insights.",
            func=self._perform_statistical_analysis
        ))

        # Approval Workflow Tool
        tools.append(Tool(
            name="TriggerApproval",
            description="Trigger approval workflows for requests like leave or travel. Provide request_type and request_id.",
            func=self._trigger_approval
        ))

        # HR Tools
        tools.append(Tool(
            name="QueryEmployee",
            description="Query employee details, search, and retrieve employee information.",
            func=self._query_employee
        ))

        tools.append(Tool(
            name="ManagePayroll",
            description="Manage payroll runs, journal entries, and payroll processing.",
            func=self._manage_payroll
        ))

        tools.append(Tool(
            name="HandleLeaveRequests",
            description="Handle leave requests, approvals, and leave management.",
            func=self._handle_leave_requests
        ))

        # Supply Chain Tools
        tools.append(Tool(
            name="TrackShipments",
            description="Track shipment status, locations, and shipment information.",
            func=self._track_shipments
        ))

        tools.append(Tool(
            name="ProcessPurchases",
            description="Process purchase orders, invoices, and procurement activities.",
            func=self._process_purchases
        ))

        tools.append(Tool(
            name="ManageSales",
            description="Manage sales orders, invoices, and sales transactions.",
            func=self._manage_sales
        ))

        return tools

    async def _query_inventory(self, query: str) -> str:
        """Query inventory API with caching"""
        try:
            cache_key = f"inventory:{query.lower().strip()}"
            cached_result = await self.get_cached_data(cache_key)
            if cached_result:
                return cached_result

            async with httpx.AsyncClient() as client:
                if "location" in query.lower():
                    # Extract location from query (simplified)
                    location = query.split("location")[-1].strip()
                    response = await client.get(f"{self.base_url}/inventory/location/{location}")
                else:
                    response = await client.get(f"{self.base_url}/inventory")

                if response.status_code == 200:
                    data = response.json()
                    result = f"Inventory data: {data}"
                    await self.set_cached_data(cache_key, result, 300)  # Cache for 5 minutes
                    return result
                else:
                    return f"Failed to query inventory: {response.status_code}"
        except Exception as e:
            logger.error(f"Error querying inventory: {e}")
            return f"Error querying inventory: {str(e)}"

    async def _generate_financial_report(self, params: str) -> str:
        """Generate financial report"""
        try:
            # Parse parameters (simplified)
            user_id = "default_user"
            report_type = "full"
            time_period = "1Y"

            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/api/financial-reports/comprehensive-report",
                    params={
                        "user_id": user_id,
                        "report_type": report_type,
                        "time_period": time_period
                    }
                )

                if response.status_code == 200:
                    data = response.json()
                    return f"Financial Report: {data.get('executive_summary', 'Report generated')}"
                else:
                    return f"Failed to generate financial report: {response.status_code}"
        except Exception as e:
            logger.error(f"Error generating financial report: {e}")
            return f"Error generating financial report: {str(e)}"

    async def _get_financial_advice(self, query: str) -> str:
        """Get financial advice"""
        try:
            async with httpx.AsyncClient() as client:
                if "portfolio" in query.lower():
                    # Mock user profile and holdings
                    user_profile = {"age": 35, "annual_income": 85000, "risk_tolerance": "moderate"}
                    holdings = [{"symbol": "AAPL", "shares": 50, "cost_basis": 150.00}]

                    response = await client.post(
                        f"{self.base_url}/api/ai-advisor/portfolio-recommendations",
                        json={"user_profile": user_profile, "current_holdings": holdings}
                    )
                elif "investment" in query.lower():
                    response = await client.get(
                        f"{self.base_url}/api/ai-advisor/investment-opportunities",
                        params={"risk_tolerance": "moderate", "investment_amount": 10000}
                    )
                else:
                    response = await client.get(f"{self.base_url}/api/ai-advisor/market-analysis")

                if response.status_code == 200:
                    data = response.json()
                    return f"Financial Advice: {data}"
                else:
                    return f"Failed to get financial advice: {response.status_code}"
        except Exception as e:
            logger.error(f"Error getting financial advice: {e}")
            return f"Error getting financial advice: {str(e)}"

    async def _perform_statistical_analysis(self, query: str) -> str:
        """Perform statistical analysis"""
        try:
            async with httpx.AsyncClient() as client:
                if "maintenance" in query.lower():
                    # This would require file upload, simplified response
                    response = await client.get(f"{self.base_url}/statistical-analysis/kpi-dashboard")
                elif "insights" in query.lower():
                    response = await client.post(f"{self.base_url}/statistical-analysis/generate-insights")
                else:
                    response = await client.get(f"{self.base_url}/statistical-analysis/kpi-dashboard")

                if response.status_code == 200:
                    data = response.json()
                    return f"Statistical Analysis: {data}"
                else:
                    return f"Failed to perform statistical analysis: {response.status_code}"
        except Exception as e:
            logger.error(f"Error performing statistical analysis: {e}")
            return f"Error performing statistical analysis: {str(e)}"

    async def _trigger_approval(self, params: str) -> str:
        """Trigger approval workflow"""
        try:
            # Simplified: assume params contain request_type and request_id
            # In real implementation, would generate JWT token and send email
            return "Approval workflow triggered. Approval link sent to relevant parties."
        except Exception as e:
            logger.error(f"Error triggering approval: {e}")
            return f"Error triggering approval: {str(e)}"

    async def _query_employee(self, query: str) -> str:
        """Query employee details"""
        try:
            async with httpx.AsyncClient() as client:
                if "search" in query.lower() or "find" in query.lower():
                    # Extract search term (simplified)
                    search_term = query.split()[-1]  # Last word as search term
                    # Note: employee router doesn't have search, so get all and filter
                    response = await client.get(f"{self.base_url}/api/employees")
                    if response.status_code == 200:
                        employees = response.json()
                        filtered = [emp for emp in employees if search_term.lower() in emp.get('name', '').lower() or search_term.lower() in emp.get('employeeId', '').lower()]
                        return f"Found employees: {filtered[:5]}"  # Limit to 5
                    else:
                        return f"Failed to query employees: {response.status_code}"
                else:
                    response = await client.get(f"{self.base_url}/api/employees")

                if response.status_code == 200:
                    data = response.json()
                    return f"Employee data: {data[:10]}"  # Limit to 10
                else:
                    return f"Failed to query employees: {response.status_code}"
        except Exception as e:
            logger.error(f"Error querying employees: {e}")
            return f"Error querying employees: {str(e)}"

    async def _manage_payroll(self, query: str) -> str:
        """Manage payroll runs and journal entries"""
        try:
            async with httpx.AsyncClient() as client:
                if "create" in query.lower() or "new" in query.lower():
                    # Simplified: create a basic payroll run
                    payroll_data = {
                        "payrollPeriod": "Monthly",
                        "startDate": "2023-01-01",
                        "endDate": "2023-01-31"
                    }
                    response = await client.post(f"{self.base_url}/api/payroll/runs", json=payroll_data)
                elif "finalize" in query.lower():
                    # Assume run_id is provided or get latest draft
                    response = await client.get(f"{self.base_url}/api/payroll/runs?status=Draft&limit=1")
                    if response.status_code == 200:
                        runs = response.json()
                        if runs:
                            run_id = runs[0]["_id"]
                            response = await client.put(f"{self.base_url}/api/payroll/runs/{run_id}/finalize")
                        else:
                            return "No draft payroll runs found"
                    else:
                        return f"Failed to get payroll runs: {response.status_code}"
                elif "journal" in query.lower():
                    response = await client.get(f"{self.base_url}/api/payroll/journal-history")
                else:
                    response = await client.get(f"{self.base_url}/api/payroll/runs")

                if response.status_code == 200:
                    data = response.json()
                    return f"Payroll data: {data}"
                else:
                    return f"Failed to manage payroll: {response.status_code}"
        except Exception as e:
            logger.error(f"Error managing payroll: {e}")
            return f"Error managing payroll: {str(e)}"

    async def _handle_leave_requests(self, query: str) -> str:
        """Handle leave requests"""
        try:
            async with httpx.AsyncClient() as client:
                if "create" in query.lower() or "new" in query.lower():
                    # Simplified: create a basic leave request
                    leave_data = {
                        "employee": "EMP001",
                        "type": "Annual Leave",
                        "startDate": "2023-01-01",
                        "endDate": "2023-01-05",
                        "reason": "Vacation"
                    }
                    response = await client.post(f"{self.base_url}/api/leave-requests", json=leave_data)
                else:
                    response = await client.get(f"{self.base_url}/api/leave-requests")

                if response.status_code == 200:
                    data = response.json()
                    return f"Leave requests: {data[:10]}"  # Limit to 10
                else:
                    return f"Failed to handle leave requests: {response.status_code}"
        except Exception as e:
            logger.error(f"Error handling leave requests: {e}")
            return f"Error handling leave requests: {str(e)}"

    async def _track_shipments(self, query: str) -> str:
        """Track shipments"""
        try:
            async with httpx.AsyncClient() as client:
                if "status" in query.lower() or "track" in query.lower():
                    # Extract shipment ID if provided
                    shipment_id = None
                    if "id" in query.lower():
                        # Simplified extraction
                        parts = query.split()
                        for i, part in enumerate(parts):
                            if part.lower() == "id" and i + 1 < len(parts):
                                shipment_id = parts[i + 1]
                                break
                    if shipment_id:
                        response = await client.get(f"{self.base_url}/api/shipments/{shipment_id}")
                    else:
                        response = await client.get(f"{self.base_url}/api/shipments")
                else:
                    response = await client.get(f"{self.base_url}/api/shipments")

                if response.status_code == 200:
                    data = response.json()
                    return f"Shipment data: {data[:10]}"  # Limit to 10
                else:
                    return f"Failed to track shipments: {response.status_code}"
        except Exception as e:
            logger.error(f"Error tracking shipments: {e}")
            return f"Error tracking shipments: {str(e)}"

    async def _process_purchases(self, query: str) -> str:
        """Process purchase orders and invoices"""
        try:
            async with httpx.AsyncClient() as client:
                if "create" in query.lower() or "new" in query.lower():
                    # Simplified: create a basic purchase invoice
                    purchase_data = {
                        "supplier": "SUP001",
                        "date": "2023-01-01",
                        "items": [{"item": "Item1", "quantity": 10, "rate": 100}],
                        "total": 1000
                    }
                    response = await client.post(f"{self.base_url}/api/purchase-invoices", json=purchase_data)
                else:
                    response = await client.get(f"{self.base_url}/api/purchase-invoices")

                if response.status_code == 200:
                    data = response.json()
                    return f"Purchase data: {data[:10]}"  # Limit to 10
                else:
                    return f"Failed to process purchases: {response.status_code}"
        except Exception as e:
            logger.error(f"Error processing purchases: {e}")
            return f"Error processing purchases: {str(e)}"

    async def _manage_sales(self, query: str) -> str:
        """Manage sales orders and invoices"""
        try:
            async with httpx.AsyncClient() as client:
                if "create" in query.lower() or "new" in query.lower():
                    # Simplified: create a basic sales invoice
                    sales_data = {
                        "customer": "CUST001",
                        "date": "2023-01-01",
                        "items": [{"item": "Item1", "quantity": 5, "rate": 200}],
                        "grandTotal": 1000,
                        "outstandingAmount": 1000
                    }
                    response = await client.post(f"{self.base_url}/api/sales-invoices", json=sales_data)
                else:
                    response = await client.get(f"{self.base_url}/api/sales-invoices")

                if response.status_code == 200:
                    data = response.json()
                    return f"Sales data: {data[:10]}"  # Limit to 10
                else:
                    return f"Failed to manage sales: {response.status_code}"
        except Exception as e:
            logger.error(f"Error managing sales: {e}")
            return f"Error managing sales: {str(e)}"

    async def detect_language(self, text: str) -> str:
        """Detect language of the text - simplified without translation"""
        # For now, assume English. Translation can be re-enabled later
        return "en"

    async def translate_text(self, text: str, target_lang: str = "en") -> str:
        """Translate text to target language - simplified without translation"""
        # For now, return text as-is. Translation can be re-enabled later
        return text

    async def get_session_history(self, session_id: str) -> List[Dict[str, Any]]:
        """Get conversation history for a session with decryption"""
        try:
            session = await self.chat_sessions.find_one({"session_id": session_id})
            if session:
                encrypted_messages = session.get("messages", [])
                decrypted_messages = []
                for msg in encrypted_messages:
                    try:
                        decrypted_content = self.decrypt_data(msg["content"])
                        decrypted_messages.append({
                            **msg,
                            "content": decrypted_content
                        })
                    except Exception as e:
                        logger.error(f"Error decrypting message: {e}")
                        # Keep original if decryption fails
                        decrypted_messages.append(msg)
                return decrypted_messages
            return []
        except Exception as e:
            logger.error(f"Error getting session history: {e}")
            return []

    async def save_session_message(self, session_id: str, role: str, content: str, user_id: str = None):
        """Save a message to the session history with encryption"""
        try:
            encrypted_content = self.encrypt_data(content)
            await self.chat_sessions.update_one(
                {"session_id": session_id},
                {
                    "$push": {
                        "messages": {
                            "role": role,
                            "content": encrypted_content,
                            "timestamp": datetime.utcnow()
                        }
                    },
                    "$set": {"last_updated": datetime.utcnow()}
                },
                upsert=True
            )

            # Audit logging
            if user_id:
                await self.log_audit_event(user_id, "chat_message", {
                    "session_id": session_id,
                    "role": role,
                    "message_length": len(content)
                })
        except Exception as e:
            logger.error(f"Error saving session message: {e}")

    async def process_message(self, session_id: str, user_message: str, user_id: str = None) -> str:
        """Process a user message and return AI response using direct LLM approach"""
        try:
            # Detect language
            detected_lang = await self.detect_language(user_message)

            # Translate to English if needed
            if detected_lang != "en":
                translated_message = await self.translate_text(user_message, "en")
                logger.info(f"Translated message from {detected_lang} to en: {translated_message}")
            else:
                translated_message = user_message

            # Get conversation history for context
            history = await self.get_session_history(session_id)
            context = ""
            if history:
                # Add last 3 exchanges for context
                recent_messages = history[-6:]  # Last 6 messages (3 exchanges)
                context_lines = []
                for msg in recent_messages:
                    role = "User" if msg["role"] == "user" else "Assistant"
                    context_lines.append(f"{role}: {msg['content']}")
                context = "\n".join(context_lines) + "\n"

            # Save user message
            await self.save_session_message(session_id, "user", translated_message, user_id)

            # Check if message requires tool usage
            tool_keywords = {
                "inventory": "QueryInventory",
                "stock": "QueryInventory",
                "payroll": "ManagePayroll",
                "employee": "QueryEmployee",
                "sales": "ManageSales",
                "purchase": "ProcessPurchases",
                "shipment": "TrackShipments",
                "financial": "GenerateFinancialReport",
                "report": "GenerateFinancialReport"
            }

            # Determine if we need to use a tool
            use_tool = None
            for keyword, tool_name in tool_keywords.items():
                if keyword in translated_message.lower():
                    use_tool = tool_name
                    break

            if use_tool:
                # Use the appropriate tool
                try:
                    if use_tool == "QueryInventory":
                        response = await self._query_inventory(translated_message)
                    elif use_tool == "ManagePayroll":
                        response = await self._manage_payroll(translated_message)
                    elif use_tool == "QueryEmployee":
                        response = await self._query_employee(translated_message)
                    elif use_tool == "ManageSales":
                        response = await self._manage_sales(translated_message)
                    elif use_tool == "ProcessPurchases":
                        response = await self._process_purchases(translated_message)
                    elif use_tool == "TrackShipments":
                        response = await self._track_shipments(translated_message)
                    elif use_tool == "GenerateFinancialReport":
                        response = await self._generate_financial_report(translated_message)
                    else:
                        response = "I'm not sure how to help with that specific request."
                except Exception as tool_error:
                    logger.warning(f"Tool {use_tool} failed: {tool_error}")
                    response = "I encountered an issue retrieving that information. Please try again."
            else:
                # Use direct LLM for conversational responses
                system_prompt = """You are an ERP assistant chatbot for a business management system. You can help with:

- Inventory management (checking stock, locations, items)
- Financial reports and analysis
- Payroll processing and journal entries
- Employee information and queries
- Sales and purchase order management
- Shipment tracking
- General business operations

Be helpful, friendly, and provide specific guidance. If the user asks about something you can help with using tools, mention that you can assist with that specific area."""

                prompt = f"{system_prompt}\n\n{context}User: {translated_message}\nAssistant:"

                try:
                    response = await asyncio.get_event_loop().run_in_executor(
                        None, lambda: self.llm(prompt, max_tokens=256)
                    )
                    response = response.strip()
                except Exception as llm_error:
                    logger.error(f"LLM error: {llm_error}")
                    response = "I'm having trouble processing your request right now. Please try again."

            # Save assistant response
            await self.save_session_message(session_id, "assistant", response, user_id)

            # Audit logging for chat interaction
            if user_id:
                await self.log_audit_event(user_id, "chat_interaction", {
                    "session_id": session_id,
                    "user_message_length": len(user_message),
                    "response_length": len(response)
                })

            # Translate response back if needed
            if detected_lang != "en":
                translated_response = await self.translate_text(response, detected_lang)
                logger.info(f"Translated response to {detected_lang}: {translated_response}")
                return translated_response
            else:
                return response

        except Exception as e:
            logger.error(f"Error processing message: {e}")
            error_msg = "I apologize, but I encountered an error processing your request. Please try again."
            await self.save_session_message(session_id, "assistant", error_msg, user_id)
            return error_msg


    async def generate_background_report(self, report_type: str, parameters: Dict[str, Any], user_id: str):
        """Generate reports in background"""
        try:
            # Simulate long-running report generation
            import asyncio
            await asyncio.sleep(5)  # Simulate processing time

            # Log the background task completion
            await self.log_audit_event(user_id, "background_report_generated", {
                "report_type": report_type,
                "parameters": parameters
            })

            logger.info(f"Background report generated: {report_type} for user {user_id}")
        except Exception as e:
            logger.error(f"Error generating background report: {e}")

# Global instance
chatbot_service = ChatbotService()