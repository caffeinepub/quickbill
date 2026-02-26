import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Migration "migration";

(with migration = Migration.run)
actor {
  type Product = {
    name : Text;
    price : Float;
  };

  type Customer = {
    id : Nat;
    name : Text;
    whatsappNumber : Text;
    billIds : List.List<Nat>;
  };

  type CustomerView = {
    id : Nat;
    name : Text;
    whatsappNumber : Text;
    billIds : [Nat];
  };

  type LineItem = {
    product : Product;
    quantity : Nat;
  };

  type Bill = {
    id : Nat;
    customerId : Nat;
    items : [LineItem];
    total : Float;
    timestamp : Int;
  };

  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      switch (Text.compare(p1.name, p2.name)) {
        case (#equal) { Float.compare(p1.price, p2.price) };
        case (order) { order };
      };
    };
  };

  let products = Map.empty<Text, Product>();
  let customers = Map.empty<Nat, Customer>();
  let bills = Map.empty<Nat, Bill>();
  var nextCustomerId = 0;
  var nextBillId = 0;

  public shared ({ caller }) func addProduct(name : Text, price : Float) : async () {
    if (products.containsKey(name)) {
      Runtime.trap("Product with this name already exists");
    };
    let product : Product = { name; price };
    products.add(name, product);
  };

  public shared ({ caller }) func deleteProduct(name : Text) : async () {
    if (not products.containsKey(name)) {
      Runtime.trap("Product does not exist");
    };
    products.remove(name);
  };

  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public shared ({ caller }) func addCustomer(name : Text, whatsappNumber : Text) : async CustomerView {
    let customer : Customer = {
      id = nextCustomerId;
      name;
      whatsappNumber;
      billIds = List.empty<Nat>();
    };
    customers.add(nextCustomerId, customer);
    nextCustomerId += 1;
    {
      customer with billIds = customer.billIds.toArray();
    };
  };

  public query ({ caller }) func getCustomers() : async [CustomerView] {
    customers.values().toArray().map(
      func(customer) { { customer with billIds = customer.billIds.toArray() } }
    );
  };

  public query ({ caller }) func getCustomer(id : Nat) : async ?CustomerView {
    switch (customers.get(id)) {
      case (null) { null };
      case (?customer) {
        ?{ customer with billIds = customer.billIds.toArray() };
      };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : Nat) : async Bool {
    if (not customers.containsKey(id)) {
      return false;
    };
    customers.remove(id);
    true;
  };

  public shared ({ caller }) func createBill(customerId : Nat, items : [LineItem]) : async Nat {
    if (items.size() == 0) {
      Runtime.trap("Bill must have at least one item");
    };

    var total = 0.0;
    for (item in items.values()) {
      total += item.product.price * item.quantity.toFloat();
    };

    let bill : Bill = {
      id = nextBillId;
      customerId;
      items;
      total;
      timestamp = Time.now();
    };

    switch (customers.get(customerId)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?customer) { customer.billIds.add(nextBillId) };
    };

    bills.add(nextBillId, bill);
    nextBillId += 1;
    bill.id;
  };

  public query ({ caller }) func getBill(id : Nat) : async Bill {
    switch (bills.get(id)) {
      case (null) { Runtime.trap("Bill not found") };
      case (?bill) { bill };
    };
  };

  public query ({ caller }) func getAllBills() : async [Bill] {
    bills.values().toArray();
  };

  public query ({ caller }) func getCustomerBills(customerId : Nat) : async [Bill] {
    switch (customers.get(customerId)) {
      case (null) { Runtime.trap("Customer not found") };
      case (?customer) {
        customer.billIds.toArray().map(
          func(billId) {
            switch (bills.get(billId)) {
              case (null) { Runtime.trap("Bill not found for customer") };
              case (?bill) { bill };
            };
          }
        );
      };
    };
  };
};
