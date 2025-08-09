import { Injectable } from '@nestjs/common';
import { ReclaimClient } from '@reclaimprotocol/zk-fetch';
import {
  transformForOnchain,
  verifyProof,
  Proof,
} from '@reclaimprotocol/js-sdk';

@Injectable()
export class ReclaimService {
  private readonly reclaimClient: ReclaimClient;

  constructor() {
    // Initialize the ReclaimClient with the app id and app secret
    const appId = process.env.APP_ID;
    const appSecret = process.env.APP_SECRET;

    if (!appId || !appSecret) {
      throw new Error(
        'APP_ID and APP_SECRET environment variables are required',
      );
    }

    this.reclaimClient = new ReclaimClient(appId, appSecret);
  }

  async generateProof(): Promise<{ transformedProof: any; proof: any }> {
    try {
      // URL to fetch the data from - in this case, the price of Ethereum in USD from the CoinGecko API
      const url =
        'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd';

      /*
       * Fetch the data from the API and generate a proof for the response.
       * The proof will contain the USD price of Ethereum.
       */
      const proof = await this.reclaimClient.zkFetch(
        url,
        {
          // public options for the fetch request
          method: 'GET',
        },
        {
          // options for the proof generation
          responseMatches: [
            /*
             * The proof will match the response body with the regex pattern (search for the price of ethereum in the response body
             the regex will capture the price in the named group 'price').
             * to extract the price of Ethereum in USD. (e.g. {"ethereum":{"usd":3000}})
             */
            {
              type: 'regex',
              value: 'ethereum":{"usd":(?<price>.*?)}}',
            },
          ],
          responseRedactions: [
            {
              regex: 'ethereum":{"usd":(?<price>.*?)}}',
            },
          ],
        },
      );

      if (!proof) {
        throw new Error('Failed to generate proof');
      }

      // Verify the proof
      const isValid = await verifyProof(proof);
      if (!isValid) {
        throw new Error('Proof is invalid');
      }

      // Transform the proof data to be used on-chain (for the contract)
      const proofData = transformForOnchain(proof as Proof);

      return { transformedProof: proofData, proof };
    } catch (error) {
      console.error('Error generating proof:', error);
      throw error;
    }
  }
}
