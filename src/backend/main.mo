import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Int "mo:core/Int";
import Order "mo:core/Order";


actor {
  type Task = {
    id : Nat;
    title : Text;
    description : Text;
    dueDate : Int;
    status : TaskStatus;
    blockedBy : ?Nat;
    createdAt : Int;
  };

  module Task {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      Nat.compare(task1.id, task2.id);
    };
  };

  type TaskStage = {
    title : Text;
    description : Text;
    dueDate : Int;
    status : TaskStatus;
    blockedBy : ?Nat;
  };

  type TaskStatus = {
    #toDo;
    #inProgress;
    #done;
  };

  type TaskError = {
    #notFound;
    #notAuthenticated;
    #invalidInput;
    #dependencyNotFound;
  };

  type Tasks = Map.Map<Nat, Task>;

  let users = Map.empty<Principal, Tasks>();

  var nextId = 0;

  public shared ({ caller }) func createTask(taskStage : TaskStage) : async Task {
    let principal = getAuthenticatedPrincipal(caller);
    let task : Task = {
      id = nextId;
      title = taskStage.title;
      description = taskStage.description;
      dueDate = taskStage.dueDate;
      blockedBy = taskStage.blockedBy;
      status = taskStage.status;
      createdAt = Time.now();
    };

    switch (taskStage.blockedBy) {
      case (null) {};
      case (?depId) {
        let userTasks = getUserTasks(principal);
        if (not userTasks.containsKey(depId)) {
          Runtime.trap("Dependency task with id " # depId.toText() # " not found");
        };
      };
    };

    let userTasks = getUserTasks(principal);
    userTasks.add(nextId, task);
    nextId += 1;
    task;
  };

  public shared ({ caller }) func updateTask(id : Nat, taskStage : TaskStage) : async Task {
    let principal = getAuthenticatedPrincipal(caller);
    let userTasks = getUserTasks(principal);
    switch (userTasks.get(id)) {
      case (null) { Runtime.trap("Task with id " # id.toText() # " not found") };
      case (?existingTask) {
        switch (taskStage.blockedBy) {
          case (null) {};
          case (?depId) {
            if (not userTasks.containsKey(depId)) {
              Runtime.trap("Dependency task with id " # depId.toText() # " not found");
            };
          };
        };

        let updatedTask : Task = {
          existingTask with
          title = taskStage.title;
          description = taskStage.description;
          dueDate = taskStage.dueDate;
          status = taskStage.status;
          blockedBy = taskStage.blockedBy;
        };
        userTasks.add(id, updatedTask);
        updatedTask;
      };
    };
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async Bool {
    let principal = getAuthenticatedPrincipal(caller);
    let userTasks = getUserTasks(principal);

    if (not userTasks.containsKey(id)) {
      Runtime.trap("Task with id " # id.toText() # " not found");
    };
    userTasks.remove(id);
    true;
  };

  public query ({ caller }) func getTask(id : Nat) : async Task {
    let principal = getAuthenticatedPrincipal(caller);
    let userTasks = getUserTasks(principal);

    switch (userTasks.get(id)) {
      case (null) { Runtime.trap("Task with id " # id.toText() # " not found") };
      case (?task) { task };
    };
  };

  public query ({ caller }) func getAllTasks() : async [Task] {
    let principal = getAuthenticatedPrincipal(caller);
    getUserTasks(principal).values().toArray().sort();
  };

  func getAuthenticatedPrincipal(caller : Principal) : Principal {
    if (caller.toText() == "2vxsx-fae") {
      Runtime.trap("Anonymous principal not allowed while accessing tasks");
    };
    caller;
  };

  func getUserTasks(principal : Principal) : Tasks {
    switch (users.get(principal)) {
      case (null) {
        let newTasks = Map.empty<Nat, Task>();
        users.add(principal, newTasks);
        newTasks;
      };
      case (?tasks) { tasks };
    };
  };
};
