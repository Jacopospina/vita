# Conversations: reuse the chat pattern

> Jacopo, comparing the Make tab's Conversations with the agent conversation pattern: "why the chat preview in cmake / conversations is not same as chat in patterns? im talking about the chat bubble that should trave when is sent from input to estination.. reuse code pls always ensure to reuse what we have in aptterns"
>
> And on its inbox: "also these should be avatars..."

- **Problem.** A reply sent in Conversations springs into the thread, while in the pattern the typed text becomes its bubble and flies from the composer to its place. The flight lives inside MiniChat, so a screen that lays out its own thread and composer can't have it.
- **Fix.** Lift the flight out of MiniChat into one shared piece of the chat module. MiniChat and Conversations both use it, so the motion is built once.
- **People.** The inbox shows each customer as a generic chat icon. A person is an Avatar.
- **Docs.** Chat bubble rule 6 says how any thread and composer gets the flight.
- **Time limit.** Not given.
- **Out of scope.** How the flight looks and times, and the rest of the Make tab.
