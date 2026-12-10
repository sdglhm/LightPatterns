---
title: "Picked contacts"
summary: "A message goes only to people the person selected, and they see the words before anything is sent."
principle: "Someone else's inbox is not a channel you open because a contact list was available."
status: published
order: 21
counters: "Friend spam"
countersUrl: "https://old.deceptive.design/friend_spam/"
tags:
  - consent
  - account
moves:
  - "Ask for contacts only for the reason written on that screen."
  - "Let the person pick recipients, and show the exact message first."
  - "Send nothing if they skip, and do not describe a skip as a failure."
avoid:
  - "Sending invites because an address book or a social login was connected."
  - "A message that claims to be from the person and was written by the product unseen."
  - "A step labeled find friends that then messages people who are not members."
sources:
  - title: "Friend spam"
    url: "https://old.deceptive.design/friend_spam/"
related:
  - voluntary-step
  - chosen-share
created: 2026-12-10
---

Friend spam asks for a contact list, or for a social login, under a reason like finding people who are already here. The product then writes to those people, often in the person’s name, including people who never used the product. The upload was the consent the interface pretended to collect. The sending was the part that was not on the screen.

Picked contacts separates the lookup from the message. Connecting an address book may show who is already a member. It does not write to anyone. A message exists only after the person selects recipients and sees the words that will go out. Skip ends the step. Nothing is queued.

## What they see before send

The list of possible people is a list, not a blast. Selected and not selected are both ordinary states. The note sits above the button: the same text the recipient will read, including the sender’s name. The button names the scope. “Send to Sam” sends to Sam. It does not send to the rest of the book.

If the product cannot show the message, it does not send the message.

:::watch
Holding the task hostage until a contact list is uploaded is [voluntary step](/patterns/voluntary-step/). Picked contacts is what happens to those contacts after access is granted.
:::

![An invite that sends only to the person who was selected, after the note is shown](./figure.svg "Sam is selected. Ada is not. The note is visible before send.")
