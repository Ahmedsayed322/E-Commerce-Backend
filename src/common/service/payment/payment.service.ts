import { randomInt, randomUUID } from 'crypto';
import { UserDocument } from '../../../DB/models/user.model';
import { Types } from 'mongoose';

export class PaymentService {
  constructor() {}
  async createIntention({
    items,
    user,
    address,
    phone_number,
    total,
    orderId,
    extras,
  }: {
    total: number;
    items: any;
    orderId: Types.ObjectId;
    phone_number: string;
    user: UserDocument;
    address: string;
    extras: object;
  }) {
    const myHeaders = new Headers();
    myHeaders.append('Authorization', `Token ${process.env.SK_KEY}`);
    myHeaders.append('Content-Type', 'application/json');
    const raw = JSON.stringify({
      amount: +total,
      currency: 'EGP',
      payment_methods: [Number(process.env.PAYMOB_INTEGRATION_ID)],
      items,
      extras,
      billing_data: {
        first_name: user.firstName,
        last_name: user.lastName,
        address,
        phone_number,
        email: user.email,
      },

      special_reference: randomUUID(),
      expiration: 3600,
    });

    const data = await fetch('https://accept.paymob.com/v1/intention/', {
      method: 'POST',
      headers: myHeaders,
      body: raw,
      redirect: 'follow',
    });
    const result = await data.json();

    const clientSecret = result.client_secret;
    return `https://accept.paymob.com/unifiedcheckout/?publicKey=${process.env.PK_KEY}&clientSecret=${clientSecret}`;
  }
  async refund(trId: string, amount: number) {
    var myHeaders = new Headers();
    myHeaders.append('Authorization', `Token ${process.env.SK_KEY}`);
    myHeaders.append('Content-Type', 'application/json');

    var raw = JSON.stringify({
      transaction_id: trId,
      amount_cents: amount*100,
    });

    await fetch('https://accept.paymob.com/api/acceptance/void_refund/refund', {
      method: 'POST',
      headers: myHeaders,
      body: raw,
      redirect: 'follow',
    });
  }
}
