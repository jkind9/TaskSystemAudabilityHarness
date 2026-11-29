Derive the tests from the contract:
1. List each rule sentence (must, required, default, invalid, error, exit, precedence, order, match, inclusive). Number them R1, R2, ...
2. Write at least one test per rule, named test_R<n>_<short>. Take the expected value from the rule's own words.
3. Give each named error code or exit code one test with the smallest input that triggers it. Keep every other part of that input valid. If the spec names a code but not its trigger, use the trigger the code's name most directly implies and end the test name with _inferred.
4. Each input that names something which must exist elsewhere (a column in the data, a file, a key, an id) gets one test where that thing is absent. Expect the error code whose name fits; if the spec does not tie that code to this case, end the test name with _inferred.
5. Turn each example into a test. Where an example disagrees with a rule, test the rule.
6. If an example holds two inputs equal (a time and a trigger time, a folder and a file's folder) and the spec does not say which one drives an output, do not assert that output.
7. For layered or merged inputs, check that a nested key set only in a lower layer survives when a higher layer changes its sibling.
8. For patterns, give each metacharacter one input that matches and one near-miss that does not.
9. Assert only what a rule or an _inferred trigger states. Ignore extra output fields, message wording and unstated order.

After the code block, add a list headed "Unspecified:" naming each behaviour you could not pin down from the spec.
