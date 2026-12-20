# Film budgets and domestic box office

Sehaj Gupta · 075103 · FORE School of Management · DBMS Assignment 2

[One-page report](075103_Sehaj%20Gupta_Assignment%202_Report.pdf) · [Independent reference results](results.txt)

## Source and scope

FiveThirtyEight, [Bechdel film data](https://github.com/fivethirtyeight/data/tree/master/bechdel), from *The Dollar-And-Cents Case Against Hollywood’s Exclusion of Women*. [CSV source](https://github.com/fivethirtyeight/data/blob/master/bechdel/movies.csv) · [Repository licence notice](https://github.com/fivethirtyeight/data#readme) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The CSV retains all original values. The included JSON selects five fields for the final ten release years, decodes HTML in titles, renames fields, converts numeric types and maps unavailable gross to null. The analysis uses the published inflation-adjusted amounts in 2013 US dollars. The other columns, including the test classifications, play no role.

One document represents a film. Its title, release year, production budget and domestic theatrical gross belong together. The source identifier becomes MongoDB’s unique _id. A title can recur across different films. The flat model avoids title joins, artificial relationships and duplicated revenue. Gross is cumulative for each film as recorded in the extract. Release periods group films by release year, not by the date of each ticket sale.

| Original | Stored field | BSON type | Meaning and rules |
|---|---|---|---|
| imdb | _id | string | Unique source label, tt followed by digits |
| title | title | string | Required, nonempty decoded title |
| year | year | int | Release year 2004–2013 inclusive |
| budget_2013$ | budget | int | Positive production cost in 2013 USD |
| domgross_2013$ | gross | int or null | Domestic ticket gross in 2013 USD. Zero is valid. Null means unavailable and excludes the film from both pipelines |

## How to reproduce

1. Download the folder with all files. Python 3.9+ is optional because films.json is included. In a terminal inside assignment2, run `python verify.py` to reproduce films.json from movies.csv and compare the printed figures with results.txt. No Python packages are required.
2. Start mongosh **from the assignment2 folder** and connect to a MongoDB 6+ deployment where you have read/write permission on sg075103_films. For a running local server use `mongosh`. For Atlas use the shell connection instructions from Connect and enter the password privately when prompted. Do not save connection strings in files.
3. Run the following two lines one at a time inside mongosh. The first reads the JSON from the working directory and inserts 1,007 films. It stops if films exists. The second is repeatable and read-only.

```javascript
load("01_load.js")
load("02_analysis.js")
```

Alternatively, in Compass create sg075103_films and its films collection. Import films.json once as a JSON array into the empty collection. Skip 01_load.js. Open the embedded shell and paste all of 02_analysis.js. Check the source count and the numeric types if validation fails. Never reimport into a populated collection.

## Quality checks

- All 1,794 source rows have distinct keys and release years within 1970–2013. Excluding 787 earlier releases leaves 1,007. Two source identifiers have unusual digit counts. Preserve them as unique labels because no external lookup depends on their format.
- No blank titles or invalid budgets in scope. Fifteen adjusted gross fields are #N/A. Keep the source and represent those values as null. The list of affected IDs is in results.txt. Substituting zero would classify missing observations as weak performance.
- The remaining 992 records pass repeat date, uniqueness and range checks. The extreme budgets belong to Primer and Avatar. The gross range runs from USD 899 to USD 825,707,158. Retain the extremes because positive values are valid and hit concentration is the subject of the second question. The source cannot establish whether every very small gross reflects a limited release.
- The source covers selected films, with no guarantee of equal coverage over time. These findings do not describe the entire industry.

## Q1. Which productions warrant extra downside review?

A studio finance head can compare the share of films with domestic gross strictly below production budget. Filter first, then bucket budgets into three planning cases using USD 25 million and USD 100 million. These round cutoffs distinguish smaller, middle and large commitments in this sample. They are assumptions and each group has at least 184 titles. The upper guard of USD 1 billion exceeds the observed maximum. Count shortfalls, divide by all valid titles in the band and round only for display.

| Budget | Below | Films | Share |
|---|---:|---:|---:|
| Under $25m |151|380|39.74%|
| $25m to below $100m |191|428|44.63%|
| $100m and above |91|184|49.46%|

The three groups sum to 992 films and 433 shortfalls. Stress-test large budgets first by rate. Investigate the middle band as well because it contains the largest number of shortfalls. International sales, marketing, cinema splits and later rights revenue are absent from the measure. It cannot identify profit or a causal budget effect.

## Q2. How dependent is a distributor’s forecast on hit films?

Use two adjacent five-year release periods to compare similar time spans. Sort by gross descending with film ID as a tie-break. Group within period, take the first ceiling of 10% of films, sum their grosses and divide by the entire period’s gross. The top tenth scales with sample size, and rounding up keeps whole films.

| Releases | Films | Top titles | Top gross, USD | Total gross, USD | Share |
|---|---:|---:|---:|---:|---:|
| 2004–08 |437|44|12,717,759,361|32,113,584,421|39.60%|
| 2009–13 |555|56|16,402,995,715|41,885,039,797|39.16%|

The two cohorts sum to 992 and USD 73,998,624,218, matching the direct sum. The observed difference is about 0.44 percentage points. Build a downside scenario in which top titles earn 20% less. With other titles unchanged, the later cohort would lose about 7.83% of its gross. This is a sensitivity exercise. The ranking is known only after release.

AI disclosure — ChatGPT assisted with designing the questions, writing the scripts, checking the calculations and drafting the report. results.txt records Python calculations, not a live MongoDB transcript. Run the shell queries and compare before submission.
