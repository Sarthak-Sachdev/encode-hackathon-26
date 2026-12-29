"""Phase 2.1: CSV parsing and PII masking."""

from datetime import date

from app.ingest.csv_parser import parse_csv
from app.ingest.pii_mask import mask_account, mask_text


def test_mask_account_keeps_last_four():
    assert mask_account("43917265") == "****7265"
    assert mask_account("4391 7265") == "****7265"
    assert mask_account("") is None
    assert mask_account(None) is None


def test_mask_text_hides_account_numbers_and_ibans():
    text = "Pay 43917265 or GB29NWBK60161331926819, ref ACME-2026-031, card 4421"
    masked = mask_text(text)
    assert "43917265" not in masked and "****7265" in masked
    assert "GB29NWBK60161331926819" not in masked and "****6819" in masked
    assert "ACME-2026-031" in masked and "4421" in masked  # short numbers are not account numbers


def test_signed_amount_column_with_pounds_and_uk_dates():
    csv = (
        "Date,Description,Amount,Counterparty Sort Code,Counterparty Account\n"
        '06/07/2026,FASTER PAYMENT ACME PRINT LTD,"-£1,186.20",20-45-77,43917265\n'
        "05/07/2026,BACS CREDIT TIDEWATER,17034.33,,\n"
    ).encode()
    result = parse_csv(csv)
    assert result.skipped == []
    acme, income = result.rows
    assert acme.date == date(2026, 7, 6)
    assert acme.amount == 1186.20 and acme.direction == "out"
    assert acme.sort_code == "20-45-77" and acme.account_masked == "****7265"
    assert income.direction == "in" and income.amount == 17034.33


def test_separate_debit_credit_columns_and_iso_dates():
    csv = (
        "Transaction Date,Details,Money Out,Money In\n"
        "2026-07-05,ADOBE *CREATIVE CLOUD,56.98,\n"
        "2026-07-09,BACS CREDIT HALCYON,,\"£11,232.11\"\n"
    ).encode()
    rows = parse_csv(csv).rows
    assert [(r.direction, r.amount) for r in rows] == [("out", 56.98), ("in", 11232.11)]


def test_bad_rows_are_skipped_with_reasons():
    csv = (
        "Date,Description,Amount\n"
        "31/02/2026,BAD DATE,-1.00\n"
        "01/07/2026,BAD AMOUNT,abc\n"
        "01/07/2026,,-3.00\n"
        "01/07/2026,GOOD,-4.00\n"
    ).encode()
    result = parse_csv(csv)
    assert [r.description for r in result.rows] == ["GOOD"]
    assert [s["line"] for s in result.skipped] == [2, 3, 4]
    assert all(s["reason"] for s in result.skipped)
