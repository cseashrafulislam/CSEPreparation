# Third-party factual data notices

`public/data/reference-facts.js` contains a curated factual snapshot. The application uses these facts to construct original MCQ wording and transparent recall-practice variants, **not** to imply that any items were sourced from an official job exam.

## Country/capital/continent/ISO data

Selected and normalized from [samayo/country-json](https://github.com/samayo/country-json), © 2015 Samson Daniel, under the [MIT license](https://github.com/samayo/country-json/blob/master/LICENSE). Some entries were deliberately excluded because capitals, names or political classifications were ambiguous, stale or transitional. Facts should be independently checked if used for a high-stakes examination.

The MIT License (MIT)

Copyright (c) 2015 Samson Daniel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Periodic table reference facts

Element names, symbols and atomic numbers checked against [Bowserinator/Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) (original dataset attribution: Wikipedia, [CC BY-SA 3.0 Unported](https://creativecommons.org/licenses/by-sa/3.0/)). Only factual names, abbreviations and atomic numbers are used; descriptions, images and expressive passages have not been copied. Attribution and the license are provided here for transparency. Changes to the reference table include selecting the established 118 elements and constructing our own exam-practice wording.

Neither source is an official BUET, BPSC, bank or recruiting-agency examination question bank.

## BCS 52 reference index and practice
- Sets 10–50: [SangbitDas/bcs-dataset](https://github.com/SangbitDas/bcs-dataset/tree/d27782829212daacaea461025a00a20b55a080f4), based on Uttoron Academy. The 5,350 records provide exam numbers, ordering, set names and subject classifications. See the project's DATA_LICENSE.md. The index contains no question text, options, images or solution notes from that collection.
- Set 51: [ExaminerPro](https://examinerpro.com/bcs-preliminary-question-solution/51st-bcs-preliminary). The 200 entries follow that page's numbering. Subject labels here are approximate and the specialized section is excluded from the 52nd written mock.
- Normalized matching fingerprints are local lookup aids. A short, generic or similarly punctuated question can match without the answer choices matching. The topic tags are automated keyword hints. Exam and item numbers are internal references to the cited compilation, not all booklet orders. The reader presents independently worded, selected exercises on the same facts, without external navigation. Some checks used the Booker Prize library, the 1954 language resolution as described in Cambridge Critical Pakistan Studies, the Constitution and the UN Security Council membership page. None of the practice questions is certified as an original BPSC question. Reading the embedded cards is offline. The original sources require internet access. The separate previous-paper importer accepts user-authorized copies.
- Reference facts: [National Portal](https://bangladesh.gov.bd/views/upazila-list/) (selected place names, duplicate names filtered), [Bangladesh Constitution](https://bdlaws.minlaw.gov.bd/act-367.html) (article topics), [UN System](https://www.un.org/en/about-us/un-system), the world facts described above, and curated historical, grammatical and literary facts. Recheck against current primary sources before relying on any individual answer. The application does not dynamically update study facts.
- 15,000 written practice prompts are 3,000 per subject. The 1,000 supplementary reasoning drills are separate. The total includes many generated comparisons, inversions and numerical variants based on shared facts. It is not a count of independent concepts or past questions. The goal calculator is illustrative, not a cutoff, official IQ scoring method or pass predictor.
