const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Mint USDC na Solanie
const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

// Endpoint do pobierania salda USDC dowolnego adresu
app.get('/usdc/:address', async (req, res) => {
  const address = req.params.address;

  try {
    const response = await fetch("https://api.mainnet-beta.solana.com", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getTokenAccountsByOwner",
        params: [
          address,
          { mint: USDC_MINT },
          { encoding: "jsonParsed" }
        ]
      })
    });

    const data = await response.json();

    let balance = 0;
    if (data.result && data.result.value) {
      for (const acct of data.result.value) {
        balance += parseInt(acct.account.data.parsed.info.tokenAmount.amount);
      }
    }

    res.json({ balance }); // w lamportach USDC (1 USDC = 1e6)
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "RPC failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend działa na porcie ${PORT}`);
});
