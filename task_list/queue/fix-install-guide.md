---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 198
id: fix-install-guide
title: Correct the installation and update instructions
status: done
rank: 13
waits_on: test-list-loader
adopt_if: The trial guide points to existing scripts and accurately describes validation and the reduced package. The offline validator and all step checks pass.
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Correct the installation and update instructions

## Goal

Correct the installation and update instructions

## Plan

1. Check the active instructions in both READMEs. 2. Point the installer guide to optional/validate.cjs. 3. Test the command offline in a disposable copy.
