import test from "node:test";
import assert from "node:assert/strict";
import { Employee } from "../src/models/employee.js";

test("employee stores classification and trims the current unit", () => {
    const employee = new Employee({ type: "فني", current_unit: " وحدة الاختبار " });

    assert.equal(employee.toObject().type, "فني");
    assert.equal(employee.toObject().current_unit, "وحدة الاختبار");
    assert.equal(employee.validateSync()?.errors.type, undefined);
    employee.type = "عامل";
    assert.equal(employee.validateSync()?.errors.type, undefined);
    employee.type = "غير صالح";
    assert.equal(employee.validateSync()?.errors.type?.kind, "enum");
});

test("employee model accepts blank optional evaluation scores", async () => {
    const employee = new Employee({
        rank: "نقيب",
        name: "موظف تجريبي",
        milId: "TEST-001",
        qualifications: {
            languageEvaluation: [{ lang: "English", grade: "" }],
        },
        reports: [{ from: "01/2026", to: "06/2026", degree: "" }],
    });

    await assert.doesNotReject(employee.validate());
    assert.equal(employee.qualifications.languageEvaluation[0].grade, null);
    assert.equal(employee.reports[0].degree, null);
});

test("employee evaluation scores cannot exceed the form's 100-point limit", () => {
    const employee = new Employee({
        rank: "نقيب",
        name: "موظف تجريبي",
        milId: "TEST-002",
        qualifications: {
            languageEvaluation: [{ lang: "English", grade: 101 }],
        },
        reports: [{ from: "01/2026", to: "06/2026", degree: 101 }],
    });

    const error = employee.validateSync();
    assert.ok(error?.errors["qualifications.languageEvaluation.0.grade"]);
    assert.ok(error?.errors["reports.0.degree"]);
});

test("employee national ID must contain exactly 14 digits", () => {
    const validEmployee = new Employee({
        rank: "نقيب",
        name: "موظف تجريبي",
        milId: "TEST-003",
        nationalId: "12345678901234",
    });
    const invalidEmployee = new Employee({
        rank: "نقيب",
        name: "موظف تجريبي",
        milId: "TEST-004",
        nationalId: "1234567890123x",
    });

    assert.equal(validEmployee.validateSync()?.errors.nationalId, undefined);
    assert.ok(invalidEmployee.validateSync()?.errors.nationalId);
});
