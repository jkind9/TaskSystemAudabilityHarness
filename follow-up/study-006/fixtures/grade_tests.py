"""Write each test's outcome in <root>/tests as JSON. Used only by the Study 6 grader."""
import json
import os
import sys
import unittest

root, output = (os.path.abspath(arg) for arg in sys.argv[1:3])
sys.path.insert(0, root)
os.chdir(root)
outcomes = {}


class Record(unittest.TestResult):
    def addSuccess(self, test):
        outcomes.setdefault(test.id(), "pass")

    def addFailure(self, test, err):
        outcomes[test.id()] = "fail"

    def addError(self, test, err):
        outcomes[test.id()] = "error"

    def addSubTest(self, test, subtest, err):
        if err is not None:
            outcomes[test.id()] = "fail" if issubclass(err[0], test.failureException) else "error"

    def addSkip(self, test, reason):
        outcomes[test.id()] = "skip"

    def addExpectedFailure(self, test, err):
        outcomes[test.id()] = "expected failure"

    def addUnexpectedSuccess(self, test):
        outcomes[test.id()] = "unexpected success"


tests = os.path.join(root, "tests")
unittest.defaultTestLoader.discover(tests, top_level_dir=tests).run(Record())
with open(output, "w", encoding="utf-8") as sink:
    json.dump(outcomes, sink, sort_keys=True)
