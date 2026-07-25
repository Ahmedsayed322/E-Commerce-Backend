export const responsePage = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>Payment Successful</title>

    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        font-family: Arial, sans-serif;
        background: linear-gradient(135deg, #f0fdf4, #dcfce7);
      }

      .card {
        width: 100%;
        max-width: 500px;
        padding: 45px 30px;
        text-align: center;
        background: #ffffff;
        border-radius: 20px;
        box-shadow: 0 15px 40px rgba(0, 0, 0, 0.1);
      }

      .icon {
        width: 80px;
        height: 80px;
        margin: 0 auto 25px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: #22c55e;
        color: white;
        font-size: 45px;
        font-weight: bold;
      }

      h1 {
        margin-bottom: 15px;
        color: #166534;
        font-size: 30px;
      }

      p {
        margin-bottom: 30px;
        color: #64748b;
        font-size: 17px;
        line-height: 1.6;
      }

      .button {
        display: inline-block;
        padding: 14px 30px;
        border-radius: 10px;
        background: #16a34a;
        color: white;
        text-decoration: none;
        font-size: 16px;
        font-weight: bold;
        transition: 0.3s;
      }

      .button:hover {
        background: #15803d;
        transform: translateY(-2px);
      }

      .footer {
        margin-top: 25px;
        font-size: 13px;
        color: #94a3b8;
      }
    </style>
  </head>

  <body>
    <div class="card">
      <div class="icon">✓</div>

      <h1>Payment Successful!</h1>

      <p>
        Your order has been paid successfully.
        Thank you for your purchase!
      </p>

      <a href="/" class="button">
        Continue Shopping
      </a>

      <div class="footer">
        You can close this page safely.
      </div>
    </div>
  </body>
  </html>
`;
