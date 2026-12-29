"""Database tables. See planning/01-architecture.md for the data model."""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Optional

from sqlalchemy import JSON, Column
from sqlmodel import Field, SQLModel


class Payee(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    canonical_name: str = Field(index=True, unique=True)
    category: str = "other"  # saas / supplier / utility / payroll / tax / rent / income / other
    known_domains: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    # [{"sort_code": "20-45-77", "acct_last4": "1234"}]
    known_bank_accounts: list[dict] = Field(default_factory=list, sa_column=Column(JSON))
    first_seen: Optional[date] = None
    last_seen: Optional[date] = None
    txn_count: int = 0
    typical_amount: Optional[float] = None
    amount_stddev: Optional[float] = None
    is_recurring: bool = False
    cadence: Optional[str] = None  # weekly / monthly / annual
    next_expected_date: Optional[date] = None
    breach_ids: list[str] = Field(default_factory=list, sa_column=Column(JSON))
    user_marked_unused: Optional[bool] = None


class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    date: date
    raw_description: str
    amount: float  # always positive; see direction
    currency: str = "GBP"
    direction: str  # "in" / "out"
    counterparty_sort_code: Optional[str] = None
    counterparty_account_masked: Optional[str] = None  # "****1234"
    payee_id: Optional[int] = Field(default=None, foreign_key="payee.id", index=True)
    source_file: Optional[str] = None


class MerchantCache(SQLModel, table=True):
    cleaned: str = Field(primary_key=True)
    canonical_name: str
    category: str


class Invoice(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    file_name: Optional[str] = None
    sender_email: Optional[str] = None
    sender_domain: Optional[str] = None
    reply_to: Optional[str] = None
    email_subject: str = ""
    email_text: str = ""  # body of the email it came with, account numbers masked
    supplier_name: Optional[str] = None
    invoice_number: Optional[str] = None
    issue_date: Optional[date] = None
    due_date: Optional[date] = None
    amount: Optional[float] = None
    currency: str = "GBP"
    bank_sort_code: Optional[str] = None
    bank_account_masked: Optional[str] = None
    iban_masked: Optional[str] = None
    raw_text: str = ""  # account numbers masked
    extraction_source: str = "fallback"  # llm / fallback
    matched_payee_id: Optional[int] = Field(default=None, foreign_key="payee.id")
    verified: bool = False


class RiskAssessment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    invoice_id: int = Field(foreign_key="invoice.id", index=True)
    verdict: str  # safe / caution / high_risk
    score: int
    # [{"rule_id", "severity", "message", "evidence"}]
    flags: list[dict] = Field(default_factory=list, sa_column=Column(JSON))


class DraftAction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    type: str  # verify_supplier / cancel_subscription / gdpr_delete
    target_payee_id: Optional[int] = Field(default=None, foreign_key="payee.id")
    invoice_id: Optional[int] = Field(default=None, foreign_key="invoice.id")
    to: Optional[str] = None
    subject: str
    body: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
