import Map "mo:core/Map";
import Nat "mo:core/Nat";
import List "mo:core/List";

module {
  type OldProduct = {
    name : Text;
    price : Float;
  };

  type OldLineItem = {
    product : OldProduct;
    quantity : Nat;
  };

  type OldBill = {
    id : Nat;
    customerName : Text;
    customerWhatsApp : Text;
    items : [OldLineItem];
    total : Float;
    timestamp : Int;
  };

  type OldActor = {
    products : Map.Map<Text, OldProduct>;
    bills : Map.Map<Nat, OldBill>;
    nextBillId : Nat;
  };

  type NewCustomer = {
    id : Nat;
    name : Text;
    whatsappNumber : Text;
    billIds : List.List<Nat>;
  };

  type NewLineItem = {
    product : OldProduct;
    quantity : Nat;
  };

  type NewBill = {
    id : Nat;
    customerId : Nat;
    items : [NewLineItem];
    total : Float;
    timestamp : Int;
  };

  type NewActor = {
    products : Map.Map<Text, OldProduct>;
    customers : Map.Map<Nat, NewCustomer>;
    bills : Map.Map<Nat, NewBill>;
    nextCustomerId : Nat;
    nextBillId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let customers = Map.empty<Nat, NewCustomer>();
    let bills = Map.empty<Nat, NewBill>();
    {
      old with customers;
      bills;
      nextCustomerId = 0;
    };
  };
};
