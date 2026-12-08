---
title: Does a personal baseline expire?
shortName: Baseline expiry
order: 3
feature: true
page: true
figure: baseline
figureCaption: Two clocks in one phone. A student’s own answers (the slow curve) stay a useful reference for years; the phone’s record of where they go (the fast curve) drops below the line within weeks.
kicker: Pre-registration · Mobile sensing
summary: >-
  A pre-registered audit of four years of phone sensing and weekly symptom answers from 220
  Dartmouth students. Their own past answers matched or beat published sensing models (accuracy
  .718 vs. .666), while the phone’s place baselines went stale within weeks.
question: Mental-health apps compare you with your own normal. How long does that normal stay valid, and what does the phone add to it?
role: Sole author
status: Pre-registered · Open code
authors: [L. Takahashi]
self: L. Takahashi
minute:
  - "Mental-health apps judge each week against a person’s own normal. I measured how long that normal lasts in four years of data from 220 Dartmouth students, with six predictions registered on OSF before any outcome was computed."
  - "A student’s own past answers predicted next week’s symptom class as well as or better than two published sensing models: **.718** vs. **.666** accuracy on one task, **.764** vs. **.777** on the other."
  - "The answers stayed a better reference than the group average for all three years tested, while the phone’s place baselines expired within **6 to 11 weeks** (exploratory). Sensing between questionnaires did not make up for asking less often."
links:
  - { label: OSF, href: "https://osf.io/r346m" }
  - { label: Code, href: "https://github.com/LTTakahashi/person-normal-study" }
blocks:
  - type: text
    heading: The question
    body: |-
      Mobile-sensing studies of mental health compare each person with their own baseline: a week counts as unusual if it differs from that person’s normal. They rarely say how old the baseline is, or how long it stays valid.

      I asked six questions about that shelf life in the College Experience Study (Nepal et al., 2024), a public dataset of weekly PHQ-4 answers (a four-item screen for anxiety and depression) and daily phone sensing from Dartmouth students, 2017 to 2022. Two matter most here. Does a student’s own past already do what published sensing models do? And how fast do the answers, and the phone’s readings, go stale?
  - type: text
    heading: How it was run
    body: |-
      Everything that could decide a result was written down first. For each prediction, the registration states the test, the numbers that count as support and the result that would show it wrong. The analysis covers 220 students and six weekly phone features: locations visited, distance travelled, sedentary time, phone-estimated sleep, number of unlocks and phone-unlock time.

      I set the question and the plan, wrote and posted the registration and its amendments, and made or approved every analysis decision. An AI-assisted scientific computing environment wrote the analysis code, ran it and drafted the analysis records; the [provenance record](https://github.com/LTTakahashi/person-normal-study/blob/main/docs/provenance.md) says which did what. I am responsible for all of it.
  - type: timeline
    stages:
      - { label: Before, text: "Only the data’s structure was examined (counts, dates, coverage). The code was built and tested on simulated data." }
      - { label: 22 Nov 2026, text: "Six predictions and their tests registered on OSF", emphasis: true }
      - { label: Each module, text: "Code frozen and hashed before its run, so any later change would show" }
      - { label: Real data, text: "One run per module. Every verdict reported as its rule returned it" }
  - type: text
    heading: Past answers against published models
    body: |-
      Two 2026 papers, by Feng et al. and Gala et al., predict next week’s PHQ-4 class from phone sensing. I rebuilt each task from the public data and scored predictors that use no sensing at all.

      On the Feng task (213 students), a weighted average of a student’s own past answers scored .718 accuracy [.683, .752]. The best published model, which also knows who the student is, scored .666. The last answer alone scored .703. On the Gala task (121 students), the same average scored .764 [.737, .791]. That clears the registered bar of .757 on the point estimate, but the interval reaches below it, and the published best (.777) uses those same past answers plus five activity scores.

      This part is a replication, not a discovery. In 2017, DeMasi, Kording and Recht found that most wellbeing-prediction studies never compared their models with a person’s own baseline, and that learned models beat one only slightly ([PLoS ONE](https://doi.org/10.1371/journal.pone.0184604)). This study repeats that warning on two 2026 benchmarks, with intervals.
  - type: stats
    items:
      - { value: ".718", label: "own past answers, Feng task (213 students)" }
      - { value: ".666", label: "best published sensing model, which also knows the student’s identity", muted: true }
      - { value: ".764", label: "own past answers, Gala task (121 students)" }
      - { value: ".777", label: "best published model: five activity scores plus the same past answers", muted: true }
  - type: text
    heading: Two clocks
    body: |-
      A baseline goes stale in two ways: the person changes, or the measurement does. The answers do drift. Their retest correlation fell from .776 across one week to .597 across a term, .507 across a year and .346 across three years (178 students). At one year, with the calendar all students share removed, the phone’s place readings had drifted further, as predicted: locations visited retested .358 below the PHQ-4 and distance .285 below. Phone use kept pace with the PHQ-4. Sleep, predicted to keep pace, fell below it.

      A later, exploratory analysis asked the question an app actually faces: how long does a four-week baseline stay a better reference than the group average? The PHQ-4 baseline never stopped being one within three years. Locations visited stopped at 6 weeks, distance at 11. The March 2020 closure accounts for much of the place drop: it cut the retest of locations by .512 and of distance by .392.
  - type: interactive
    name: baseline-shelf-life
  - type: text
    heading: What the phone adds
    body: |-
      A second amendment, registered after the main results were read and labelled exploratory, asked what the six features add once identity, the calendar and the student’s own answers are accounted for. In this dataset, little:

      - **Who and when.** On held-out students, the features pick out break weeks (AUC .814) and the remote period (AUC .913). Swapping them for dates changes benchmark accuracy by −.008 [−.020, +.003].
      - **Near the ceiling.** Past answers forecast next week at r = .819. A second answer from the same week reaches only .857.
      - **Like for like.** Run unmodified on its authors’ own data file, the code released with the Feng paper comes within .02 of the printed accuracy in 26 of 32 runs, and past answers beat its best model by .088 [.054, .128].
      - **One weak trace.** Within a student, an unusual week of phone-estimated sleep goes with a sharp PHQ-4 rise in the same week (odds ratio 1.54 [1.20, 1.96]). As an alarm it is nearly useless: a rise follows only 4.6% of sleep alarms, against 3.45% of all weeks.
      - **Asking less often.** In the registered test, asking every 4 weeks instead of every week cost .030 in balanced accuracy, and sensing between answers lowered accuracy at every spacing instead of recovering it.
  - type: text
    heading: Scorecard
    body: |-
      Every verdict follows the rule written in the registration, applied to the numbers as computed. Q1 held. Q5 held by its rule, but the rule proved a weak test: its alarm bar sat below what the design produces with no change at all. Q2, Q3, Q4 and Q6 are undetermined. Each missed part of its predicted pattern, mostly because the rules asked point estimates to land inside narrow ranges (Q6 missed by .00013), and none met its “we are wrong” condition.
  - type: stats
    items:
      - { value: "1", label: "prediction held (Q1)" }
      - { value: "1", label: "held by its rule, on a weak test (Q5)", muted: true }
      - { value: "4", label: "undetermined (Q2, Q3, Q4, Q6)" }
      - { value: "0", label: "met their “we are wrong” condition" }
  - type: text
    heading: Limits
    body: |-
      - **One college.** Two entering classes at one selective college, aged about 18 to 22, during a pandemic.
      - **The pandemic sits inside the long gaps.** Every three-year gap contains March 2020, so the PHQ-4’s fall beyond one year cannot be separated from it.
      - **Retest is a population quantity.** It describes how the ranking of students changes with the gap, not an expiry date for any one person.
      - **Accuracy rewards stability.** On the 30% of benchmark samples whose class changes, every predictor is right less than 40% of the time.
      - **“Sensing does not help” is conditional.** It rests on six weekly features and two untuned models, as registered.
      - **Amendment 2 is exploratory.** Its analyses were chosen after the registered results were read, so its predictions were not blind.
  - type: text
    heading: What comes next
    body: |-
      - A replication on GLOBEM under its own registration. The code is packaged and tested on simulated data only.
      - Richer sensing than the six registered features, which this study does not test.
      - A dataset without a pandemic in the middle, to date the PHQ-4’s decay beyond one year.

      A baseline is the simplest model of a person. Knowing when it expires is a first step toward models that keep learning about someone for years without losing what still holds.
citation: "**L. Takahashi**. *Does a personal baseline expire? A pre-registered four-year audit of the College Experience Study.* Open Science Framework, 2026. Registration osf.io/r346m; Amendment 1 osf.io/92kws; Amendment 2 (exploratory) osf.io/rf97d. Code MIT, results CC BY 4.0."
---
