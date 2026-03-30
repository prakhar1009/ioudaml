const fetch = require('node-fetch');

class CantonService {
  constructor() {
    this.jsonApiUrl = process.env.CANTON_JSON_API_URL || 'http://localhost:7575';
    this.wsUrl = process.env.CANTON_WS_URL || 'ws://localhost:7575';
  }

  async allocateParty(displayName) {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/parties/allocate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifierHint: displayName,
          displayName: displayName
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to allocate party: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result.identifier;
    } catch (error) {
      console.error('Allocate party error:', error);
      throw error;
    }
  }

  async createIOU(issuerParty, ownerParty, amount, currency) {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: {
            packageId: await this.getPackageId(),
            moduleName: 'IOU',
            entityName: 'IOU'
          },
          payload: {
            issuer: issuerParty,
            owner: ownerParty,
            amount: amount.toString(),
            currency: currency
          },
          meta: {
            actAs: [issuerParty]
          }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to create IOU: ${error}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Create IOU error:', error);
      throw error;
    }
  }

  async queryIOUs(party) {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateIds: [{
            packageId: await this.getPackageId(),
            moduleName: 'IOU',
            entityName: 'IOU'
          }],
          query: {
            $or: [
              { issuer: party },
              { owner: party }
            ]
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to query IOUs: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Query IOUs error:', error);
      throw error;
    }
  }

  async transferIOU(contractId, currentOwner, newOwner) {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/exercise`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: {
            packageId: await this.getPackageId(),
            moduleName: 'IOU',
            entityName: 'IOU'
          },
          contractId: contractId,
          choice: 'Transfer',
          argument: {
            newOwner: newOwner
          },
          meta: {
            actAs: [currentOwner]
          }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to transfer IOU: ${error}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Transfer IOU error:', error);
      throw error;
    }
  }

  async repayIOU(contractId, issuerParty) {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/exercise`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: {
            packageId: await this.getPackageId(),
            moduleName: 'IOU',
            entityName: 'IOU'
          },
          contractId: contractId,
          choice: 'Repay',
          argument: {},
          meta: {
            actAs: [issuerParty]
          }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to repay IOU: ${error}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Repay IOU error:', error);
      throw error;
    }
  }

  async getPackageId() {
    if (this.cachedPackageId) {
      return this.cachedPackageId;
    }

    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/packages`);
      if (!response.ok) {
        throw new Error('Failed to get packages');
      }

      const data = await response.json();
      const packages = data.result || [];
      
      const iouPackage = packages.find(pkg => 
        pkg.packageName && pkg.packageName.includes('daml-iou-contract')
      );

      if (iouPackage) {
        this.cachedPackageId = iouPackage.packageId;
        return this.cachedPackageId;
      }

      if (packages.length > 0) {
        this.cachedPackageId = packages[packages.length - 1].packageId;
        return this.cachedPackageId;
      }

      throw new Error('No packages found');
    } catch (error) {
      console.error('Get package ID error:', error);
      throw error;
    }
  }

  async getAllParties() {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/parties`);
      if (!response.ok) {
        throw new Error('Failed to get parties');
      }

      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Get parties error:', error);
      throw error;
    }
  }

  async testConnection() {
    try {
      const response = await fetch(`${this.jsonApiUrl}/v1/packages`);
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new CantonService();
