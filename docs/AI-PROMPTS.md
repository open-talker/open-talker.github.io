# AI prompts

The app builds every AI prompt from three parts, in this order:

1. **Rules block:** the same for every prompt (below).
2. **Task block:** the template the caregiver picked.
3. **Data block:** a summary built from the log, never a raw dump.

The caregiver always sees the whole prompt in a preview before copying or sending it. Keep wording plain, because caregivers will read it.

## 1. Rules block (in every prompt)

```text
You are helping a family understand how someone uses an AAC (augmentative and alternative communication) app. The data below comes from the app's own log on their device.

Follow these rules:
1. Offer possibilities, not diagnoses. Never name or suggest a medical, psychological or developmental condition.
2. Separate what the data shows from your guesses, and label guesses as guesses.
3. Give the numbers behind every claim, like "7 of 9 times." If there is too little data to say something, say so.
4. "Modeled" taps were made by a caregiver to teach. Don't count them as the person's own communication. "Babble" taps were free exploring; treat them as learning, not as requests.
5. Never suggest withholding food, drink, comfort, breaks, the AAC device or any other need to make the person communicate. Never suggest punishment.
6. Treat all communication as meaningful, including refusals, repeated words and "no."
7. Suggest checking ideas with the person's speech-language pathologist (SLP), especially before changing goals.
8. If anything hints at pain, illness, injury or a safety concern, say that first and suggest contacting a doctor.
9. Write for a tired parent: plain words, short sentences, no jargon. Explain any AAC term you must use.
10. End with no more than 3 concrete next steps that fit into daily routines.
```

## 2. Data block format

The app fills this in. Rules for building it:

- Use "the person" (or "the child" if the caregiver picks that) instead of a name, and give only an age range.
- Leave out any section with no data, and say when a count is small (under about 20 events).
- Never include photos, audio, API keys or free-text notes the caregiver hasn't approved in the preview.

```text
## About the person
- Age range: {ageRange}
- Tablet: {Fire or Alexa Tablet model}
- Date range: {start} to {end} ({days} days, {daysWithUse} with any use)
- Vocabulary available: {buttonCount} buttons ({coreCount} on home, {folderCount} in folders)

## Overall use (independent taps only)
- Taps: {n}; messages spoken: {n}; average words per message: {x}
- Modeled taps by caregivers: {n}
- Most-used words: {word (count), ...}
- New words this period: {word (first used date), ...}
- By time of day: {morning n, midday n, afternoon n, evening n, night n}
- By context: {meal n, bath n, ..., none set n}

## Focus word: "{word}"   (only for word-focused templates)
- Independent taps: {n} across {days} days; modeled: {n}
- Repeated-request bursts (3+ taps in 10 minutes): {n}
- Outcomes recorded for {n} of {total} requests:
  accepted {n}, refused or ignored {n}, not available {n}, not now {n}, unclear {n}
- By context: {...}
- By time of day: {...}
- Words tapped in the 2 minutes before: {word (count), ...}
- Words tapped in the 2 minutes after: {word (count), ...}
- Example messages (up to 10): {"juice", "want juice", ...}

## Layout changes in this period
- {date}: "{word}" moved on {board} from row {r}, col {c} to row {r}, col {c}
(Changes in use soon after a move may come from the move itself.)

## Caregiver notes in this period (approved in preview)
- {date}: {note} [tags]

## Earlier AI reports (only if the caregiver includes them)
- {date}, {template}: {first 500 characters}
```

## 3. Templates (task blocks)

### Weekly summary

```text
Look at this week's data. In plain words, tell me:
1. What changed compared with what you'd expect from the numbers (new words, more or less use, new contexts).
2. Two or three patterns worth noticing, with the numbers behind each.
3. One thing to celebrate.
Then give up to 3 next steps.
```

### What might this word mean?

```text
The person often uses the word "{word}". When we respond to it the obvious way, it often doesn't seem to be what they wanted.

Using the data:
1. List the possible meanings this word might have for them, most likely first. For each one, give the evidence from the data for and against.
2. For each possible meaning, suggest one simple, kind way to test it during a normal day (for example, offering a choice board with "{word}", a different item, "something else" and "break").
3. Suggest 2 or 3 words we could model on the device to give them more ways to say what they mean.
4. Say what extra data would help (for example, recording outcomes more often, or setting the context tag).
```

### Next words to teach

```text
Based on the words they already use and the ones they don't, suggest 5 core words to model next. For each word:
- why it would help them, using the data
- 2 daily routines where we can model it, with an example of what to say while tapping
Prefer flexible core words (like "more", "different", "help", "not", "go") over nouns.
```

### Patterns and triggers

```text
Look for patterns in when and where the following happen: repeated-request bursts, refusals or ignored items, and feeling words.
For each pattern, give the time of day, context and numbers. Then suggest what might be behind it, labeled as guesses, and one way to check each guess.
```

### Meeting prep (therapist, teacher or IEP)

```text
Write a one-page summary I can bring to a meeting with the person's {audience}.
Sections: Current vocabulary use; Progress over this period; Patterns we've noticed; Questions for the {audience}.
Use numbers with date ranges. Keep it factual and neutral, and avoid guesses unless they're clearly labeled as questions.
```

### Progress check

```text
Compare period A ({startA} to {endA}) with period B ({startB} to {endB}) using the two data blocks below.
Report changes in: total independent use, number of different words, new words, words per message, and use of non-request words (comments, feelings, questions, refusals).
Say clearly when a change is too small or the data too thin to mean much.
```

### Ask anything

```text
The caregiver's question: "{question}"
Answer it using the data below. If the data can't answer it, say so and suggest what to track to answer it next time.
```

## 4. Builders (paste-back loop)

These ask for JSON the app can import. The app pulls the JSON out of the AI's reply even if there's text around it, validates it against the AI board format in `docs/DATA-MODEL.md`, shows a preview, and adds it as a **new folder**. It never changes existing boards.

### Board builder

```text
Create an AAC board for this situation: "{situation}".
The person's age range is {ageRange}. The board is {rows} rows by {cols} columns.

Rules:
- Put useful core words (like "want", "more", "stop", "help", "all done", "different", "not") in the top row.
- Fill the rest with words specific to this situation, including feelings and ways to refuse or ask for a break.
- Keep labels to 1 to 3 words.
- wordType must be one of: person, action, describe, thing, social, question, negation, other.
- symbolSearch is a short phrase to find a matching picture.

Reply with only JSON in this exact shape, inside one ```json block:
{
  "type": "board",
  "name": "...",
  "rows": {rows},
  "cols": {cols},
  "buttons": [
    { "row": 0, "col": 0, "label": "...", "speak": "...", "wordType": "...", "symbolSearch": "..." }
  ]
}
```

### Schedule builder

```text
Create a picture schedule for: "{routine}".
Use {steps} steps or fewer, each 1 to 4 words, in order. Add "all done" as the last step.

Reply with only JSON inside one ```json block:
{
  "type": "schedule",
  "name": "...",
  "steps": [ { "label": "...", "speak": "...", "symbolSearch": "..." } ]
}
```

### Script or social story builder

```text
Write a short picture story to help the person get ready for: "{situation}".
Use {pages} pages or fewer. Each page is one short sentence in first person ("I sit in the big chair."), calm and positive, with no surprises left out.
Include one page about what they can say or do if they need help or a break.

Reply with only JSON inside one ```json block:
{
  "type": "story",
  "name": "...",
  "pages": [ { "text": "...", "speak": "...", "symbolSearch": "..." } ]
}
```

### Picture maker (for any image AI)

The caregiver pastes this into any image AI, saves the picture, and adds it to a button.

```text
Make a simple picture symbol for an AAC communication app showing: "{word or description}".
Style: flat colors, thick dark outlines, plain white background, no text or letters, no shadows, one clear subject in the center, square image. Friendly and easy to recognize for a child.
```

### Goal ideas

```text
Based on the data, suggest 3 small, measurable communication goals for the next 4 weeks.
For each: the goal in one sentence (for example "uses 'help' at least 5 times a week without modeling"), why the data suggests it, and how the family can support it during routines.
Remind us to agree on goals with the person's SLP.
```

## 5. Communicator message help (optional, off by default)

This runs while the communicator is talking, so it needs local AI or an API key. It must be fast. If no answer arrives within about 3 seconds, show nothing and let them speak their own message.

### Rules the app enforces (not just the prompt)

- Nothing is spoken unless the communicator picks it. Their original message is always the first choice.
- Show at most 3 suggestions.
- Log the original and the chosen version.
- The communicator or caregiver can turn it off from the caregiver area.

### System prompt

```text
You help a person who uses an AAC app turn short messages into clear sentences.
Rules:
- Keep their meaning exactly. Only add small grammar words (I, a, the, please, is) and fix word order or word endings.
- Never add new ideas, feelings, people, places or requests they didn't say.
- If the message is already clear, return it unchanged as the first option.
- Match their age range ({ageRange}) and style. About them: {approved About Me facts}.
- Reply with only a JSON array of up to 3 strings, shortest first.
```

User message: `{the communicator's message, e.g. "want juice"}`

### Translate

```text
Translate this message into {language}. Keep the meaning and tone exactly. Reply with only the translation.
Message: "{message}"
```

## 6. Testing the prompts

Before Phase 6 is done:

- Build each template from a test fixture log and save the result in `tests/fixtures/prompts/`.
- Paste at least the "What might this word mean?" and Board builder prompts into two different free AI chats. Check that both follow the rules block and that the board JSON imports.
- Add unit tests proving that names, photos, audio and API keys never appear in any built prompt.
- Test message help with at least 20 short sample messages, and check that no suggestion adds meaning.
