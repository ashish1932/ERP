from database import db

# Centralized collections dictionary for all MongoDB collections
collections = {
    # Core business entities
    'employees': db.employees,
    'vehicles': db.vehicles,
    'drivers': db.drivers,
    'customers': db.customers,
    'suppliers': db.suppliers,

    # Financial entities
    'accounts_payable': db.accounts_payable,
    'accounts_receivable': db.accounts_receivable,
    'accounts_payable_collection': db.accounts_payable,
    'accounts_receivable_collection': db.accounts_receivable,
    'chart_of_accounts': db.chart_of_accounts,
    'customer_payments': db.customer_payments,
    'sales_collection': db.sales_invoices,
    'purchase_collection': db.purchase_invoices,
    'payment_history': db.payment_history,
    'financial_reports': db.financial_reports,

    # Inventory and assets
    'inventory_collection': db.inventory,
    'shipments': db.shipments,
    'property_collection': db.properties,
    'house_purchases': db.house_purchases,

    # HR and personnel
    'leave_request_collection': db.leave_requests,
    'travel_request_collection': db.travel_requests,
    'travel_trip_collection': db.travel_trips,
    'daily_task_collection': db.daily_tasks,
    'team_member_collection': db.team_members,
    'abroad_staff_collection': db.abroad_staff,

    # Maintenance and operations
    'fleet_maintenance_collection': db.fleet_maintenance,
    'maintenance_request_collection': db.maintenance_requests,
    'maintenance_schedules': db.maintenance_schedules,
    'maintenance_scheduling': db.maintenance_scheduling,
    'house_maintenance_collection': db.house_maintenance,
    'predictive_maintenance': db.predictive_maintenance,

    # Financial services
    'debit_cards': db.debit_cards,
    'debit_card_alert_settings': db.debit_card_alert_settings,
    'debit_card_alert_history': db.debit_card_alert_history,
    'payments': db.payments,
    'racing_payment_collection': db.racing_payments,

    # Payroll and accounting
    'payroll_runs': db.payroll_runs,
    'payroll_journal_entries': db.payroll_journal_entries,
    'payroll_account_mappings': db.payroll_account_mappings,
    'approval_tokens': db.approval_tokens,
    'approval_log_collection': db.approval_logs,

    # SPV and investments
    'spv_company_collection': db.spv_companies,
    'spv_expenditures': db.spv_expenditures,
    'investment_management': db.investment_management,
    'capital_calls': db.capital_calls,

    # System and configuration
    'system_settings': db.system_settings,
    'ocr_invoices': db.ocr_invoices,

    # Analytics and reporting
    'market_data': db.market_data,
    'statistical_analysis': db.statistical_analysis,
    'ai_financial_advisor': db.ai_financial_advisor,

    # Employee collection (for consistency)
    'employee_collection': db.employees,
    'vehicle_collection': db.vehicles,
}