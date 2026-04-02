import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Blob "mo:core/Blob";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import List "mo:core/List";
import Int "mo:core/Int";
import OutCall "http-outcalls/outcall";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module TransactionStatus {
    public type Type = {
      #success;
      #processing;
      #failed;
      #pending;
    };

    public func toText(status : Type) : Text {
      switch (status) {
        case (#success) { "Success" };
        case (#processing) { "Processing" };
        case (#failed) { "Failed" };
        case (#pending) { "Pending" };
      };
    };

    public func compare(status1 : Type, status2 : Type) : Order.Order {
      let toNat = func(status : Type) : Nat {
        switch (status) {
          case (#success) { 0 };
          case (#processing) { 1 };
          case (#failed) { 2 };
          case (#pending) { 3 };
        };
      };
      Nat.compare(toNat(status1), toNat(status2));
    };
  };

  module PaymentMethod {
    public type Type = {
      #googlePay;
      #creditCard;
      #debitCard;
      #upi;
    };

    public func toText(method : Type) : Text {
      switch (method) {
        case (#googlePay) { "Google Pay" };
        case (#creditCard) { "Credit Card" };
        case (#debitCard) { "Debit Card" };
        case (#upi) { "UPI" };
      };
    };

    public func compare(method1 : Type, method2 : Type) : Order.Order {
      let toNat = func(method : Type) : Nat {
        switch (method) {
          case (#googlePay) { 0 };
          case (#creditCard) { 1 };
          case (#debitCard) { 2 };
          case (#upi) { 3 };
        };
      };
      Nat.compare(toNat(method1), toNat(method2));
    };
  };

  module Transaction {
    public type Type = {
      id : Text;
      customerName : Text;
      amount : Nat;
      timestamp : Time.Time;
      paymentMethod : PaymentMethod.Type;
      status : TransactionStatus.Type;
      userId : Principal;
    };

    public func compareById(t1 : Type, t2 : Type) : Order.Order {
      Text.compare(t1.id, t2.id);
    };

    public func compareByTime(t1 : Type, t2 : Type) : Order.Order {
      Int.compare(t1.timestamp, t2.timestamp);
    };

    public func compareByAmount(t1 : Type, t2 : Type) : Order.Order {
      Nat.compare(t1.amount, t2.amount);
    };
  };

  module ApiKey {
    public type Type = {
      key : Blob;
      createdAt : Time.Time;
      lastAccessed : ?Time.Time;
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let transactions = Map.empty<Text, Transaction.Type>();
  let apiKeys = Map.empty<Principal, ApiKey.Type>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createTransaction(
    customerName : Text,
    amount : Nat,
    paymentMethod : PaymentMethod.Type,
    userId : Principal,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create transactions");
    };
    // Verify caller is creating transaction for themselves, unless admin
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only create transactions for yourself");
    };
    let id = "txn_" # Time.now().toText();
    let transaction : Transaction.Type = {
      id;
      customerName;
      amount;
      timestamp = Time.now();
      paymentMethod;
      status = #pending;
      userId;
    };
    transactions.add(id, transaction);
    id;
  };

  public query ({ caller }) func getAllTransactionsSortedByTime() : async [Transaction.Type] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let filtered = if (isAdmin) {
      transactions.values().toArray();
    } else {
      transactions.filter(
        func(_id, txn) {
          txn.userId == caller;
        }
      ).values().toArray();
    };
    filtered.sort(Transaction.compareByTime);
  };

  public query ({ caller }) func getTransactionsByStatus(status : TransactionStatus.Type) : async [Transaction.Type] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    transactions.filter(
      func(_id, txn) {
        txn.status == status and (isAdmin or txn.userId == caller);
      }
    ).values().toArray();
  };

  public query ({ caller }) func getTransactionsByCustomer(customerName : Text) : async [Transaction.Type] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    transactions.filter(
      func(_id, txn) {
        txn.customerName == customerName and (isAdmin or txn.userId == caller);
      }
    ).values().toArray();
  };

  type TransformationInput = OutCall.TransformationInput;
  public query func transform(input : TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func processPayment(transactionId : Text) : async TransactionStatus.Type {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can process payments");
    };
    let transaction = switch (transactions.get(transactionId)) {
      case (null) { Runtime.trap("Transaction not found") };
      case (?txn) { txn };
    };
    // Verify caller owns the transaction, unless admin
    if (transaction.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only process your own transactions");
    };

    let externalPaymentResult = await OutCall.httpGetRequest("https://example.com/payment/process", [], transform);

    let newStatus = if (externalPaymentResult == "success") {
      #success;
    } else if (externalPaymentResult == "fail") {
      #failed;
    } else { #processing };
    let updatedTransaction : Transaction.Type = {
      transaction with
      status = newStatus;
    };
    transactions.add(transactionId, updatedTransaction);
    newStatus;
  };

  public shared ({ caller }) func createApiKey() : async Blob {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can create API keys");
    };
    let key = Blob.fromArray([1, 2, 3, 4]);
    let apiKey : ApiKey.Type = {
      key;
      createdAt = Time.now();
      lastAccessed = null;
    };
    apiKeys.add(caller, apiKey);
    key;
  };

  public shared ({ caller }) func getApiKey() : async Blob {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can retrieve API keys");
    };
    switch (apiKeys.get(caller)) {
      case (null) { Runtime.trap("API key not found") };
      case (?apiKey) {
        let updatedApiKey : ApiKey.Type = {
          apiKey with
          lastAccessed = ?Time.now();
        };
        apiKeys.add(caller, updatedApiKey);
        apiKey.key;
      };
    };
  };

  public query ({ caller }) func getWeeklyAnalytics() : async [Nat] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view analytics");
    };
    let analyticsList = List.empty<Nat>();
    for (i in Nat.range(0, 7)) {
      let dailyTotal = transactions.values().toArray().foldLeft(
        0,
        func(acc, txn) {
          if (isTransactionOnDay(txn, i)) { acc + txn.amount } else { acc };
        },
      );
      analyticsList.add(dailyTotal);
    };
    analyticsList.toArray();
  };

  func isTransactionOnDay(transaction : Transaction.Type, daysAgo : Nat) : Bool {
    let now = Time.now();
    let transactionTime = transaction.timestamp;
    let dayInNanos = 24 * 60 * 60 * 1000000000.toInt();
    let dayStart = now - (daysAgo * dayInNanos);
    transactionTime >= dayStart and transactionTime < (dayStart + dayInNanos);
  };

  public shared ({ caller }) func deleteTransaction(transactionId : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can delete transactions");
    };
    transactions.remove(transactionId);
  };

  public shared ({ caller }) func updateTransactionStatus(transactionId : Text, status : TransactionStatus.Type) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can update transaction status");
    };
    let transaction = switch (transactions.get(transactionId)) {
      case (null) { Runtime.trap("Transaction not found") };
      case (?txn) { txn };
    };
    let updatedTransaction : Transaction.Type = {
      transaction with
      status;
    };
    transactions.add(transactionId, updatedTransaction);
  };

  public query ({ caller }) func getTransactionCount() : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view transaction counts");
    };
    transactions.size();
  };

  public query ({ caller }) func getTodaysTransactionCount() : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view transaction counts");
    };
    transactions.values().toArray().foldLeft(
      0,
      func(acc, txn) {
        if (isTransactionOnDay(txn, 0)) { acc + 1 } else { acc };
      },
    );
  };
};
