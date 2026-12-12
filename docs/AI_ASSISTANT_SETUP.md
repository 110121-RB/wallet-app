# AI Quick Entry and Receipt Scanner

This MVP uses Gemini through authenticated Supabase Edge Functions. The Gemini
API key is never included in the Expo application. AI responses are validated
in the app and become editable drafts. Only the existing transaction service
can save a transaction.

## 1. Gemini API key

Create a Gemini API key in Google AI Studio. Keep the project on the free tier
for the demonstration and do not enable paid billing unless that is an explicit
decision. Never add the key to `.env`, `app.json`, or an `EXPO_PUBLIC_` variable.

Set the Edge Function secret:

```sh
supabase secrets set GEMINI_API_KEY=your_key_here
```

The default model is `gemini-2.5-flash`. It can be changed without modifying
the app:

```sh
supabase secrets set GEMINI_MODEL=gemini-2.5-flash
```

## 2. Deploy the functions

Link the local folder to the existing Supabase project, then deploy both
authenticated functions:

```sh
supabase link --project-ref mzaqqpqbgvtjjzhdnnnz
supabase functions deploy ai-transaction
supabase functions deploy ai-receipt
```

JWT verification should remain enabled. Do not deploy either function with
`--no-verify-jwt`.

## 3. Run the app

Use Node 22 as declared by `package.json`:

```sh
npm install
npx expo start
```

For receipt scanning, test on a physical iPhone. Camera and photo-library usage
messages are configured through the `expo-image-picker` plugin in `app.json`.

## Security behavior

- Edge Functions verify the caller with Supabase Auth.
- Functions do not receive or accept a user ID and never write to PostgreSQL.
- The Gemini key is read only from a server-side secret.
- Categories and wallet names sent to Gemini are allowlists, not database IDs.
- The client validates type, positive amount, date format, category, wallet,
  currency, and confidence before showing a draft.
- Receipt images are sent for one recognition request and are not uploaded to
  Supabase Storage by this MVP.
- The existing transaction form performs the final validation and save.

## Demonstration

1. Sign in and ensure the account has at least one wallet.
2. Open **AI Quick Entry** on Home.
3. Enter `今日コンビニで850円使った。`.
4. Review the AI preview. Select a wallet or category on the review screen if
   the input did not identify one.
5. Press **Add Transaction** and confirm it appears on Home.
6. Open AI Quick Entry again, take a clear Japanese receipt photo, and review
   the total, date, merchant, and category.
7. Correct any field on the transaction review screen and save.

## Known limitations

- The MVP supports Gemini only. Ollama and AI financial insights are deferred.
- Currency is limited to JPY because the existing application formats money as
  yen and has no per-transaction currency column.
- Receipt scanning produces exactly one transaction.
- A receipt cannot determine which wallet paid, so the user normally selects it.
- Very large images are rejected. Camera quality is reduced before upload, but
  there is no dedicated resize dependency.
- The repository does not include the original RLS migrations for `wallets`,
  `transactions`, and `users`; confirm those policies in Supabase before a
  public release.

## Manual verification checklist

### Quick Entry

- English expense and income
- Japanese expense
- Vietnamese expense
- Missing amount and missing date
- Unknown category and wallet
- Invalid Edge Function response
- Gemini timeout and API error
- Repeated presses on Analyze and Add Transaction

### Receipt Scanner

- Clear Japanese receipt
- Blurry/cropped receipt
- Missing total or date
- Tax-inclusive receipt (final total is not increased again)
- Correct amount manually before saving
- Cancel camera/library picker
- Leave the review screen without saving

### Regression

- Login/logout
- Add/edit/delete a manual transaction
- Wallet, budget, saving goal, recurring transaction, and statistics screens
- iPhone and static Expo Web export
