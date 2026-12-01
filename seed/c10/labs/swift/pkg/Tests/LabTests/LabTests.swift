import Testing
@Test func soma() { #expect(1 + 1 == 2) }
@Test func opcional() { let s: String? = nil; #expect((s ?? "x") == "x") }
