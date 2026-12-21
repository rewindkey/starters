// On servers with text search and ranking enabled, these native
// indexes take care of token matching, positions and weekly windows.
import { query, signedIn, t, table } from "@rewindkey/sdk";

export const accounts = table.tenant("accounts", {
  id: t.id(), title: t.text(), currency: t.text().min(3).max(3),
  balance: t.int64(), receipts: t.scores().max(20),
}, account => ({
  byName: t.search(account.title),
  balancePerCurrency: t.rank(account.balance).per(account.currency),
  bestPerCurrency: t.leaderboard(account.receipts).per(account.currency).week().keep(2),
}));

export const findAccounts = query().can(signedIn).input({ words: t.text().min(1) })
  .handle(({ words }) => accounts.byName().matching(m => m.title.containsAll(words)).first(50));

export const standings = query().can(signedIn).input({ currency: accounts.currency })
  .handle(async ({ currency }) => ({
    largest: await accounts.balancePerCurrency(currency).first(5),
    weekly: await accounts.bestPerCurrency(currency).week().first(5),
  }));
